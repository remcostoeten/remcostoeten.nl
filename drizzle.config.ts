import { defineConfig } from 'drizzle-kit'

export default defineConfig({
	schema: './src/server/db/schema.ts',
	out: './src/server/db/migrations',
	dialect: 'postgresql',
	tablesFilter: ['!v2026_*'],
	dbCredentials: {
		url: process.env.DATABASE_URL!
	}
})
