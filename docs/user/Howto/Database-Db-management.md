# Manage databases

On the **Databases** tab of a MySQL, MariaDB or PostgreSQL datastore, you list, create and drop databases. Every datastore has the default database `ccxdb`.

On Microsoft SQL Server, create databases with SQL, for example with `sqlcmd` and `CREATE DATABASE`. See [Export data or copy it to another datastore](Export-Data.md#microsoft-sql-server). In the Always On configuration, only `ccxdb` is replicated to the secondary. See [Limitations](../Reference/Products/MSSQLServer/limitations.md).

This page does not apply to Valkey.

## Prerequisites

- A MySQL, MariaDB or PostgreSQL datastore in the **Available** state.
- On PostgreSQL, the user that will own the database. See [Manage database users](Database-User-management.md).

## List databases

1. Open the datastore and go to the **Databases** tab.
2. Look at the table. It shows the **Database Name**, the **Size** and the number of **Tables** of each database.

![Databases tab with ccxdb and one more database](../images/listdatabasepostgres.png)

The statistics are updated once per hour and are approximate.

## Create a database

1. Go to the **Databases** tab.
2. Click **Create new database**.
3. Enter the **Database name**.
4. On PostgreSQL, select the **Db owner**.
5. Click **Create**.

![Create new database dialog for PostgreSQL](../images/createdatabasepostgres.png)

The new database appears in the table.

## Drop a database

:::danger

Dropping a database deletes all its data. You cannot undo it, except by [restoring a backup](Restore-backup.md).

:::

1. Go to the **Databases** tab.
2. In the row of the database, click the delete icon in the **Actions** column.
3. Click **OK** to confirm.

![Drop database confirmation](../images/dropdatabase.png)

You cannot drop `ccxdb`.

## Troubleshooting

### Drop database does not finish on MySQL or MariaDB

If the delete icon keeps spinning, a metadata lock on the database, or on a table in it, is blocking `DROP DATABASE`.

1. Connect to the primary with the `mysql` or `mariadb` client.
2. Run `SHOW PROCESSLIST;` to find the session that holds the lock.
3. Release the lock, or end the session with `KILL <ID>;`, or wait until the lock is released.

## Related

- [Manage database users](Database-User-management.md)
- [Export data or copy it to another datastore](Export-Data.md)
