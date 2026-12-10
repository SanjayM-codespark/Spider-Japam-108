/**
 * Brings the database up behind the already listening HTTP server.
 *
 * cPanel stops an idle Node app and starts a new process on the next request,
 * so that request arrives while the database is still being set up. It is held
 * until setup finishes instead of being turned away. A failed setup is tried
 * again on a later request, so one lost connection does not need a restart.
 */
function createDbStartup(setUp, { waitMs = 8000, retryMs = 5000, onReady, onError } = {}) {
    const state = { ready: false, error: null };
    let running = null;
    let failedAt = 0;

    const start = () => {
        if (state.ready) return Promise.resolve();
        if (running) return running;
        if (state.error && Date.now() - failedAt < retryMs) return Promise.resolve();

        running = Promise.resolve()
            .then(setUp)
            .then(() => {
                state.ready = true;
                state.error = null;
                if (onReady) onReady();
            })
            .catch((err) => {
                state.error = err;
                failedAt = Date.now();
                if (onError) onError(err);
            })
            .finally(() => {
                running = null;
            });
        return running;
    };

    // Resolves when setup ends, or after waitMs if it is taking longer. The
    // wait stays under the mobile app's 10 second request timeout.
    const wait = async () => {
        if (state.ready) return;
        let timer;
        await Promise.race([
            start(),
            new Promise((resolve) => {
                timer = setTimeout(resolve, waitMs);
            }),
        ]);
        clearTimeout(timer);
    };

    return { state, start, wait };
}

module.exports = createDbStartup;
