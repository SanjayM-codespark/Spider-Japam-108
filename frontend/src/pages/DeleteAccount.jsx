import { Link } from 'react-router-dom'
import { usePageTitle } from '../usePageTitle.js'

const STEPS = [
    {
        title: 'Open the app',
        description: 'Open the Japam108 app on your phone and make sure you are signed in.',
    },
    {
        title: 'Go to Settings',
        description: 'Tap Settings from the app menu.',
    },
    {
        title: 'Tap Delete Account',
        description: 'Scroll to the account section and tap "Delete Account".',
    },
    {
        title: 'Confirm deletion',
        description: 'Read the confirmation message, then tap "Delete" to permanently delete your account.',
    },
]

function DeleteAccount() {
    usePageTitle('Delete Account')

    return (
        <div className="reset-password-container">
            <div className="ui-card reset-password-card delete-account-card">
                <div className="ui-card__body">
                    <div className="reset-password-header">
                        <h1 className="ui-card__title">Delete Your Japam108 Account</h1>
                        <p className="ui-card__subtitle">
                            Follow these steps in the Japam108 mobile app to delete your account.
                        </p>
                    </div>

                    <ol className="delete-account-steps">
                        {STEPS.map((step, index) => (
                            <li key={step.title} className="delete-account-step">
                                <span className="delete-account-step__number">{index + 1}</span>
                                <div className="delete-account-step__content">
                                    <h2 className="delete-account-step__title">{step.title}</h2>
                                    <p className="delete-account-step__description">{step.description}</p>
                                </div>
                            </li>
                        ))}
                    </ol>

                    <div className="delete-account-warning">
                        Deleting your account is permanent. Your account access and saved data will be removed and cannot be recovered.
                    </div>

                    <div className="reset-password-footer">
                        <Link to="/" className="reset-password-link">
                            Back to home
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default DeleteAccount
