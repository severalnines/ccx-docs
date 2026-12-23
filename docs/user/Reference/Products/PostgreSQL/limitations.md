# Limitations

This page lists the limitations of PostgreSQL datastores in CCX.

## Permissions

CCX creates the admin user `ccxadmin` with these role attributes:

- `LOGIN`, `CREATEDB`, `CREATEROLE`, `REPLICATION`, `INHERIT`
- `NOSUPERUSER`, `NOBYPASSRLS`

Because `ccxadmin` is not a superuser:

- It can only read objects that it owns or that grant it access. For example, `pg_dump` as `ccxadmin` fails on a schema owned by another user. See [Export data](../../../Howto/Export-Data.md).
- It cannot create extensions that require a superuser. See [Extensions](extensions.md).
- It cannot change server settings with `ALTER SYSTEM`. Use a parameter group instead. See [Configuration](configuration.md).

If you need a superuser, create an admin user on the **Users** tab and turn on **Grant host-level control (PostgreSQL SUPERUSER)**. You must confirm that this user can run operating system commands on the database host and that you are responsible for the risks. See [Database user management](../../../Howto/Database-User-management.md).

:::danger

A superuser can change or delete data and settings that CCX needs to manage the datastore, including replication and backups. Give the superuser privilege only to users that need it.

:::

## Extensions

Only the extensions listed in [Extensions](extensions.md) are supported: pgvector, PostGIS and pgAudit, and the trusted extensions that ship with PostgreSQL.

## Configuration parameters

You can change only the parameters that a parameter group offers. Other parameters are set by CCX. See [Configuration](configuration.md).

## Replication

- Replication is asynchronous. A replica can lag behind the primary, and a failover can lose the most recent transactions that had not reached the replica.
- Replicas accept only reads.

## Restore

Point-in-time recovery is available only when you restore on the existing datastore, not when you create a datastore from a backup. See [Restore](restore.md).
