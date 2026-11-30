const sampleUsers = [
    ["Dhileepan", "dhileepan@example.com", true],
    ["Priya", "priya@example.com", true],
    ["Arun", "arun@example.com", false],
    ["Kavya", "kavya@example.com", false],
    ["Ravi", "ravi@example.com", true],
    ["Meena", "meena@example.com", false],
];

module.exports = async ({query}) => {
    const existing = await query("SELECT 1 FROM users LIMIT 1");
    if (existing.rowCount > 0) {
        return;
    }

    for (const [name, email, premium] of sampleUsers) {
        await query(
            `INSERT INTO users (name, email, premium)
             VALUES ($1, $2, $3)
             ON CONFLICT (email) DO NOTHING`,
            [name, email, premium],
        );
    }
};
