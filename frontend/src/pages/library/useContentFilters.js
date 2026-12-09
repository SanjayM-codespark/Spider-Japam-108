import { useEffect, useState } from 'react'
import { apiFetch } from '../../api.js'

/**
 * The choices for the Category, Subcategory and Deity filters.
 *
 * Everything is loaded once: there are a few dozen categories and subcategories
 * and one entry per deity in use, so narrowing the Subcategory list to the
 * chosen category is done here without another request.
 *
 * Pass withDeities=false on pages that have no deity filter to skip that call.
 */
function useContentFilters(withDeities = true) {
    const [categories, setCategories] = useState([])
    const [subcategories, setSubcategories] = useState([])
    const [deities, setDeities] = useState([])

    useEffect(() => {
        let active = true
        const load = (path, key, set) =>
            apiFetch(path)
                .then((response) => response.json())
                .then((data) => {
                    if (active && data.success) set(data[key])
                })
                // A filter list that fails to load just stays empty; the table works without it.
                .catch(() => {})

        load('/admin/categories', 'categories', setCategories)
        load('/admin/subcategories', 'subcategories', setSubcategories)
        if (withDeities) load('/admin/library-contents/filters', 'deities', setDeities)

        return () => {
            active = false
        }
    }, [withDeities])

    return {
        categoryOptions: categories.map((c) => ({ value: String(c.id), label: c.name })),
        // Every subcategory, or only those of one category once it is chosen.
        // Unfiltered, the label names the category so equal names stay distinct.
        subcategoryOptionsFor: (categoryId) =>
            subcategories
                .filter((s) => !categoryId || String(s.category_id) === String(categoryId))
                .map((s) => ({
                    value: String(s.id),
                    label: categoryId ? s.name : `${s.category_name} > ${s.name}`,
                })),
        subcategories,
        deityOptions: deities.map((d) => ({ value: d.name, label: `${d.name} (${d.count})` })),
    }
}

export default useContentFilters
