import { FormField, Input } from '../ui/index.js'
import { APP_LANGUAGES } from './languages.js'

/**
 * One box per app language for a category or subcategory name, as
 * {ta: {name}}. A blank box shows the English name in the app.
 */
function NameTranslations({ idPrefix, value, onChange }) {
    return APP_LANGUAGES.map((language) => (
        <FormField key={language.value} label={`Name in ${language.label}`} id={`${idPrefix}-${language.value}`}>
            <Input
                id={`${idPrefix}-${language.value}`}
                value={value[language.value]?.name || ''}
                onChange={(e) => onChange({ ...value, [language.value]: { name: e.target.value } })}
            />
        </FormField>
    ))
}

export default NameTranslations
