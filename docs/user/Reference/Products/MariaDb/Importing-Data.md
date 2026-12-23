# Importing data

This procedure imports data from an existing MariaDB server into a MariaDB datastore in CCX. It loads a dump of the source into the datastore, then keeps the datastore up to date with replication until you move your applications.

On this page:

- The **source** is the MariaDB server you import from.
- The **CCX primary** is the primary node of the CCX datastore you import into.

:::note

To copy the data without replication, follow only [Create the databases on the datastore](#create-the-databases-on-the-datastore), [Create a dump of the source](#create-a-dump-of-the-source) and [Load the dump on the CCX primary](#load-the-dump-on-the-ccx-primary), and leave out `--master-data`. [Export data or copy it to another datastore](../../../Howto/Export-Data.md) describes this in more detail.

:::

## Before you start

MariaDB has less fine-grained privileges and fewer replication features than MySQL. See [Limitations](limitations.md). To keep the system databases of the datastore intact, respect these rules while the import and the replication run:

- Do not create, change or drop users on the source. User changes on the source replicate into the `mysql` database of the datastore and can damage it.
- Set `binlog_ignore_db` on the source to `mysql`, `performance_schema` and `sys`, so that changes to these databases are not written to the binary log.

## Prerequisites

- A MariaDB datastore in CCX in the **Available** state.
- Binary logging is turned on on the source, and `server_id` is not `0`.
- The source accepts connections from the CCX primary on its MariaDB port. Allow the IP address of the CCX primary in the firewall of the source.
- The source and the host where you run the `mariadb` client are trusted sources in the CCX datastore firewall. See [Firewall](../../../Howto/Firewall.md).
- The `ccxadmin` password and the primary host of the datastore, from the **Nodes** tab.

## Create the databases on the datastore

`ccxadmin` can only create objects in databases that were created from CCX. For each database you import, create a database with the same name:

1. Open the datastore and go to the **Databases** tab.
2. Click **Create new database**.
3. Enter the name of the database, then create it.

See [Database management](../../../Howto/Database-Db-management.md).

## Create a replication user on the source

Run on the source:

```sql
CREATE USER 'repluser'@'%' IDENTIFIED BY '<REPL_PASSWORD>';
GRANT REPLICATION SLAVE ON *.* TO 'repluser'@'%';
```

## Point the CCX primary to the source

MariaDB uses `CHANGE MASTER TO` to set the replication source. Run on the CCX primary:

```sql
CHANGE MASTER TO
  MASTER_HOST='<SOURCE_HOST>',
  MASTER_PORT=<SOURCE_PORT>,
  MASTER_USER='repluser',
  MASTER_PASSWORD='<REPL_PASSWORD>',
  MASTER_SSL=1;
```

- `<SOURCE_HOST>`: the IP address or host name of the source.
- `<SOURCE_PORT>`: the MariaDB port of the source, usually `3306`.

The binary log file and position are not set here. The dump sets them in a later step.

## Create a dump of the source

:::danger

The dump must contain only your application databases. Never include `mysql`, `sys`, `performance_schema` or `information_schema`, and do not use `--all-databases`.

:::

Run on a host that can connect to the source:

```bash
mariadb-dump -h <SOURCE_HOST> -u <SOURCE_ADMIN> -p --master-data --single-transaction \
  --triggers --routines --events --databases <DATABASES> > dump.sql
```

- `<SOURCE_ADMIN>`: a user on the source with privileges to dump the databases and to read the binary log position.
- `<DATABASES>`: the databases to import, separated by spaces.

`--master-data` adds a `CHANGE MASTER TO` statement with the binary log file and position of the dump. When you load the dump, this statement sets the start position for replication.

If the dump contains stored procedures, triggers, events or views, remove the `DEFINER` clauses. Otherwise the load fails with `ERROR 1227`. This can take a while for a large dump:

```bash
sed -E '/^(CREATE|\/\*![0-9]+ CREATE\*\/|\/\*![0-9]+ DEFINER=)/ s/ DEFINER=`[^`]*`@`[^`]*`//' dump.sql > dump-nodefiner.sql
```

## Load the dump on the CCX primary

```bash
mariadb -h <PRIMARY_HOST> -u ccxadmin -p < dump-nodefiner.sql
```

`<PRIMARY_HOST>` is the primary host from the **Nodes** tab. Load `dump.sql` instead if you did not remove `DEFINER` clauses.

## Start replication

This replication link does not use GTIDs. Turn off `gtid_strict_mode` on the datastore while it runs, so that MariaDB does not enforce identical GTIDs across the nodes. Turn it on again after the migration.

1. Run on the CCX primary:

    ```sql
    SET GLOBAL gtid_strict_mode=0;
    START REPLICA;
    ```

2. Check the replication status:

    ```sql
    SHOW REPLICA STATUS\G
    ```

3. Check that both threads run. MariaDB still uses the `Slave_` and `Master_` names in this output:

    ```text
                   Slave_IO_State: Waiting for master to send event
                              ...
                 Slave_IO_Running: Yes
                Slave_SQL_Running: Yes
    ```

4. Repeat `SHOW REPLICA STATUS\G` until `Seconds_Behind_Master` is `0`. The CCX primary then has all changes from the source.

## Move your applications

1. Stop all writes to the source.
2. Run `SHOW REPLICA STATUS\G` on the CCX primary until `Seconds_Behind_Master` is `0`.
3. Stop replication, remove the replication settings and turn `gtid_strict_mode` on again:

    ```sql
    STOP REPLICA;
    RESET REPLICA ALL;
    SET GLOBAL gtid_strict_mode=1;
    ```

4. Point your applications to the CCX datastore.

## Troubleshooting

If replication does not start, check that:

- You followed all the steps above.
- The source accepts connections from the IP address of the CCX primary.
- `MASTER_HOST` is the correct IP address or host name of the source.
- The replication user exists on the source and the password is correct.
- The dump is recent. If the source no longer has the binary log file from the dump, create a new dump.

`SHOW REPLICA STATUS\G` shows the last error in `Last_IO_Error` and `Last_SQL_Error`.
