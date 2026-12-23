# Importing data

This page describes how to import a database into a PostgreSQL datastore in CCX. You make a logical dump of the database on the source server with `pg_dump`, then load the dump into the datastore with `psql`.

To copy data from one CCX datastore to another, see [Export data](../../../Howto/Export-Data.md).

## Prerequisites

- A PostgreSQL datastore in the **Available** state, with the same or a newer major version than the source.
- `pg_dump` and `psql` of the datastore's major version on the host that runs the import.
- The IP address of that host added as a trusted source. See [Firewall](../../../Howto/Firewall.md).
- The primary host and the `ccxadmin` password, from the **Nodes** tab, under **Connection information**.
- A user on the source that can read all objects in the database, for example the owner of the objects.

## Import a database

1. Stop writes to the source database. Changes made after the dump starts are not copied.
2. Dump the database from the source:

   ```bash
   pg_dump "host=<SOURCE_HOST> user=<SOURCE_USER> dbname=<DATABASE>" \
     --no-owner --no-privileges --no-publications --no-subscriptions -f <DATABASE>.sql
   ```

3. Create the database on the datastore. Skip this step if you import into `ccxdb`, which already exists:

   ```bash
   psql "host=<PRIMARY_HOST> user=ccxadmin dbname=postgres sslmode=require" -c "CREATE DATABASE <DATABASE>"
   ```

   You can also create the database on the **Databases** tab, with **Create new database**.

4. Load the dump into the new database:

   ```bash
   psql "host=<PRIMARY_HOST> user=ccxadmin dbname=<DATABASE> sslmode=require" -v ON_ERROR_STOP=1 -f <DATABASE>.sql
   ```

5. Repeat steps 2 to 4 for each database you want to import.

Replace these placeholders:

- `<SOURCE_HOST>` and `<SOURCE_USER>`: the host of the source server and a user that can read the whole database.
- `<DATABASE>`: the name of the database.
- `<PRIMARY_HOST>`: the primary host of the CCX datastore.

`psql` asks for the password. Load the dump into the primary. Replicas accept only reads.

## Roles and ownership

- `--no-owner` and `--no-privileges` leave out the owners and grants of the source, because the source roles do not exist on the datastore. After the load, `ccxadmin` owns all objects.
- Create your application roles on the datastore, then grant them privileges. You can create roles with SQL or on the **Users** tab. See [Database user management](../../../Howto/Database-User-management.md).
- If the database has row-level security policies for specific roles (`CREATE POLICY ... TO <ROLE>`), create those roles before the load. Otherwise the load stops at the policy.
- Do not use `pg_dumpall`. It copies roles with their passwords, including `ccxadmin`, and loading it changes the `ccxadmin` password of the datastore.

## Extensions

The dump contains a `CREATE EXTENSION` statement for each extension in the source database. An extension that is not supported, or that requires a superuser, fails to load. See [Extensions](extensions.md).

## Check the import

1. Connect to the imported database on the datastore:

   ```bash
   psql "host=<PRIMARY_HOST> user=ccxadmin dbname=<DATABASE> sslmode=require"
   ```

2. In `psql`, list the tables and compare them with the source:

   ```text
   \dt
   ```

3. Compare the row counts of the most important tables with the source:

   ```sql
   SELECT count(*) FROM <TABLE>;
   ```

The **Databases** tab also shows the size of each database. The statistics there are updated once per hour.
