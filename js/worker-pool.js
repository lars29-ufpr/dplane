/**
 * dplane v3.0 — ComputeWorkerPool
 * Gerenciador genérico multi-core de Web Workers com cancelamento por geração,
 * progresso incremental e transferência zero-copy de ArrayBuffers.
 * Padrão arquitetural compartilhado com a suíte (dplane & Palantir Dynamica).
 */
class ComputeWorkerPool {
    constructor(workerScriptUrl, options = {}) {
        this.workerScriptUrl = workerScriptUrl;
        const hw = (typeof navigator !== 'undefined' && navigator.hardwareConcurrency) ? navigator.hardwareConcurrency : 4;
        this.size = Math.max(1, Math.min(options.maxWorkers || 8, hw));
        this.workers = [];
        this.nextWorkerIdx = 0;
        this.jobCounter = 0;
        this.activeGenerations = new Map(); // group -> latestGenerationId
        this.pendingJobs = new Map();       // jobId -> { resolve, reject, onProgress, group, generation }
        this._init();
    }

    _init() {
        for (let i = 0; i < this.size; i++) {
            const w = new Worker(this.workerScriptUrl);
            w.onmessage = (e) => this._handleMessage(e.data);
            w.onerror = (err) => this._handleError(err);
            this.workers.push(w);
        }
    }

    _handleMessage(msg) {
        if (!msg || typeof msg.jobId !== 'number') return;
        const job = this.pendingJobs.get(msg.jobId);
        if (!job) return;

        // Preempção: descarta respostas de gerações antigas
        if (this.activeGenerations.get(job.group) !== job.generation) {
            if (msg.type === 'RESULT' || msg.type === 'ERROR') {
                this.pendingJobs.delete(msg.jobId);
            }
            return;
        }

        if (msg.type === 'PROGRESS') {
            if (typeof job.onProgress === 'function') {
                job.onProgress(msg.percent || 0, msg.meta || null);
            }
            return;
        }

        this.pendingJobs.delete(msg.jobId);
        if (msg.type === 'ERROR') {
            job.reject(new Error(msg.error || 'Worker computation error'));
        } else {
            job.resolve(msg);
        }
    }

    _handleError(err) {
        console.error('[ComputeWorkerPool] Worker error:', err);
    }

    /**
     * Invalida qualquer tarefa pendente pertencente ao grupo especificado.
     */
    cancelGroup(group = 'default') {
        const nextGen = (this.activeGenerations.get(group) || 0) + 1;
        this.activeGenerations.set(group, nextGen);
        for (const [jobId, job] of this.pendingJobs.entries()) {
            if (job.group === group && job.generation < nextGen) {
                this.pendingJobs.delete(jobId);
            }
        }
        return nextGen;
    }

    /**
     * Despacha uma tarefa para o próximo worker disponível (round-robin).
     * Se preempt=true (padrão), cancela automaticamente execuções anteriores do mesmo grupo.
     */
    run(task, payload = {}, options = {}) {
        const group = options.group || 'default';
        const preempt = options.preempt !== false;
        const generation = preempt ? this.cancelGroup(group) : (this.activeGenerations.get(group) || 1);
        this.activeGenerations.set(group, generation);

        const jobId = ++this.jobCounter;
        const worker = this.workers[this.nextWorkerIdx];
        this.nextWorkerIdx = (this.nextWorkerIdx + 1) % this.workers.length;

        return new Promise((resolve, reject) => {
            this.pendingJobs.set(jobId, {
                resolve,
                reject,
                onProgress: options.onProgress || null,
                group,
                generation
            });
            worker.postMessage(
                { type: 'RUN_JOB', jobId, task, payload },
                options.transfer || []
            );
        });
    }

    /**
     * Divide uma tarefa em N fatias (uma por worker do pool) e agrega os resultados.
     */
    runParallelSlices(task, slicePayloads, options = {}) {
        const group = options.group || 'default';
        const generation = this.cancelGroup(group);
        const promises = slicePayloads.map((slicePayload, sliceIndex) => {
            const jobId = ++this.jobCounter;
            const worker = this.workers[sliceIndex % this.workers.length];
            return new Promise((resolve, reject) => {
                this.pendingJobs.set(jobId, {
                    resolve,
                    reject,
                    onProgress: null,
                    group,
                    generation
                });
                worker.postMessage({
                    type: 'RUN_JOB',
                    jobId,
                    task,
                    payload: { ...slicePayload, sliceIndex, totalSlices: slicePayloads.length }
                });
            });
        });
        return Promise.all(promises);
    }

    terminate() {
        this.workers.forEach(w => w.terminate());
        this.workers = [];
        this.pendingJobs.clear();
    }
}

if (typeof window !== 'undefined') {
    window.ComputeWorkerPool = ComputeWorkerPool;
}
