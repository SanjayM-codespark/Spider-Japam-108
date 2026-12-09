import { useEffect, useState } from 'react'
import { API_URL } from '../api.js'
import { loggedFetch } from '../apiLog.js'

// Checks the backend status endpoint (/api/) once on load and shows a banner
// when something is wrong: the API is unreachable, or the database is down.
// Renders nothing when everything is fine.
function ServerStatusBanner() {
    const [problem, setProblem] = useState(null)

    useEffect(() => {
        let mounted = true

        loggedFetch(`${API_URL}/`, { cache: 'no-store' })
            .then(async (response) => {
                const type = response.headers.get('content-type') || ''
                if (!type.includes('application/json')) {
                    return {
                        title: 'API not reachable',
                        detail:
                            'The server returned a web page instead of the API. Check BASE_PATH in backend/.env and restart the app.',
                    }
                }
                const data = await response.json()
                if (data.database !== 'connected') {
                    return {
                        title: 'Database unavailable',
                        detail: data.databaseError
                            ? `${data.databaseError}. Fix the DB_* values in backend/.env and restart the app.`
                            : 'The database is still connecting. Reload the page in a moment.',
                    }
                }
                return null
            })
            .catch(() => ({
                title: 'Backend not reachable',
                detail: 'Could not contact the server. Make sure the Node.js app is running.',
            }))
            .then((result) => {
                if (mounted) setProblem(result)
            })

        return () => {
            mounted = false
        }
    }, [])

    if (!problem) return null

    return (
        <div className="server-status" role="alert">
            <i className="fa-solid fa-triangle-exclamation" aria-hidden="true" />
            <div>
                <strong>{problem.title}</strong>
                <span>{problem.detail}</span>
            </div>
        </div>
    )
}

export default ServerStatusBanner
