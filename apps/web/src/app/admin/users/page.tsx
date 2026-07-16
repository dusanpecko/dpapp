import { getUsersList } from './actions'
import { UsersDataTable } from '@/components/admin/users/UsersDataTable'

export default async function AdminUsersPage() {
    const users = await getUsersList()

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold tracking-tight">Používatelia</h1>
                <div className="text-sm text-muted-foreground">
                    Celkom: {users.length}
                </div>
            </div>

            <UsersDataTable users={users as any} />
        </div>
    )
}
