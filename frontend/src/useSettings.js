import { createContext, useContext } from 'react'

export const DEFAULT_SETTINGS = {
    app_name: 'Japam108',
    playstore_link: 'https://play.google.com/store/apps/details?id=com.spidernaamjap',
    app_store_link: 'https://apps.apple.com/in/app/japam108/id6841478854',
    loaded: false,
}

export const SettingsContext = createContext(DEFAULT_SETTINGS)

export function useSettings() {
    return useContext(SettingsContext)
}