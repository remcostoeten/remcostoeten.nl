import { catalogue } from '../catalogue'

export function GET() {
    return Response.json(catalogue)
}
