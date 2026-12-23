# Importing data

This procedure imports data from an existing MySQL server into a MySQL datastore in CCX. It loads a dump of the source into the datastore, then keeps the datastore up to date with replication until you move your applications.

On this page:

- The **source** is the MySQL server you import from.
- The **CCX primary** is the primary node of the CCX datastore you import into.

:::note

To copy the data without replication, follow only the steps in [Create a dump of the source](#create-a-dump-of-the-source) and [Load the dump on the CCX primary](#load-the-dump-on-the-ccx-primary), and leave out `--source-data`. [Export data or copy it to another datastore](../../../Howto/Export-Data.md) describes this in more detail.

:::

For a source in Amazon RDS or Google Cloud SQL, see [Importing data from Amazon RDS](Importing-Data-from-AWS-RDS.md) and [Importing data from Google Cloud SQL](Importing-Data-from-GCP.md).

## Prerequisites

- A MySQL datastore in CCX in the **Available** state.
- Binary logging is turned on on the source, and `server_id` is not `0`.
- The source has `gtid_mode=ON` and `enforce_gtid_consistency=ON`. CCX runs with `gtid_mode=ON`, so replication from a source without GTIDs stops at the first anonymous transaction. If you cannot turn GTIDs on at the source, add `ASSIGN_GTIDS_TO_ANONYMOUS_TRANSACTIONS=LOCAL` to `CHANGE REPLICATION SOURCE TO`.
- The source accepts connections from the CCX primary on its MySQL port. Allow the IP address of the CCX primary in the firewall of the source.
- The source and the host where you run the `mysql` client are trusted sources in the CCX datastore firewall. See [Firewall](../../../Howto/Firewall.md).
- `mysqldump` 8.0.26 or later on the host where you create the dump. Older versions use `--master-data` instead of `--source-data`.
- The `ccxadmin` password and the primary host of the datastore, from the **Nodes** tab.

## Create a replication user on the source

Run on the source:

```sql
CREATE USER 'repluser'@'%' IDENTIFIED BY '<REPL_PASSWORD>';
GRANT REPLICATION SLAVE, REPLICATION CLIENT ON *.* TO 'repluser'@'%';
```

## Point the CCX primary to the source

Run on the CCX primary:

```sql
CHANGE REPLICATION SOURCE TO
  SOURCE_HOST='<SOURCE_HOST>',
  SOURCE_PORT=<SOURCE_PORT>,
  SOURCE_USER='repluser',
  SOURCE_PASSWORD='<REPL_PASSWORD>',
  SOURCE_SSL=1;
```

- `<SOURCE_HOST>`: the IP address or host name of the source.
- `<SOURCE_PORT>`: the MySQL port of the source, usually `3306`.

The binary log file and position are not set here. The dump sets them in a later step.

## Create a replication filter on the CCX primary

The filter stops replication from changing the system databases of the datastore. Run on the CCX primary:

```sql
CHANGE REPLICATION FILTER REPLICATE_IGNORE_DB=(mysql, sys, performance_schema);
```

:::danger

If replication changes the system databases of the datastore, the datastore can stop working and you must create it again.

:::

## Create a dump of the source

The dump must contain only your application databases. Never include `mysql`, `sys`, `performance_schema` or `information_schema`, and do not use `--all-databases`.

Run on a host that can connect to the source:

```bash
mysqldump -h <SOURCE_HOST> -u <SOURCE_ADMIN> -p --set-gtid-purged=OFF --source-data \
  --single-transaction --triggers --routines --events --databases <DATABASES> > dump.sql
```

- `<SOURCE_ADMIN>`: a user on the source with privileges to dump the databases and to read the binary log position.
- `<DATABASES>`: the databases to import, separated by spaces.

`--source-data` adds a `CHANGE REPLICATION SOURCE TO` statement with the binary log file and position of the dump. When you load the dump, this statement sets the start position for replication.

If the dump contains stored procedures, triggers, events or views, remove the `DEFINER` clauses. Otherwise the load fails with `ERROR 1227`:

```bash
sed -E '/^(CREATE|\/\*![0-9]+ CREATE\*\/|\/\*![0-9]+ DEFINER=)/ s/ DEFINER=`[^`]*`@`[^`]*`//' dump.sql > dump-nodefiner.sql
```

## Load the dump on the CCX primary

```bash
mysql -h <PRIMARY_HOST> -u ccxadmin -p < dump-nodefiner.sql
```

`<PRIMARY_HOST>` is the primary host from the **Nodes** tab. Load `dump.sql` instead if you did not remove `DEFINER` clauses.

## Start replication

1. Run on the CCX primary:

    ```sql
    START REPLICA;
    ```

2. Check the replication status:

    ```sql
    SHOW REPLICA STATUS\G
    ```

3. Check that both threads run:

    ```text
                 Replica_IO_State: Waiting for source to send event
                              ...
               Replica_IO_Running: Yes
              Replica_SQL_Running: Yes
    ```

4. Repeat `SHOW REPLICA STATUS\G` until `Seconds_Behind_Source` is `0`. The CCX primary then has all changes from the source.

## Move your applications

1. Stop all writes to the source.
2. Run `SHOW REPLICA STATUS\G` on the CCX primary until `Seconds_Behind_Source` is `0`.
3. Stop replication and remove the replication settings and the filter:

    ```sql
    STOP REPLICA;
    RESET REPLICA ALL;
    CHANGE REPLICATION FILTER REPLICATE_IGNORE_DB=();
    ```

4. Point your applications to the CCX datastore.

## Troubleshooting

If replication does not start, check that:

- You followed all the steps above.
- The source accepts connections from the IP address of the CCX primary.
- `SOURCE_HOST` is the correct IP address or host name of the source.
- The replication user exists on the source and the password is correct.
- The dump is recent. If the source no longer has the binary log file from the dump, create a new dump.

`SHOW REPLICA STATUS\G` shows the last error in `Last_IO_Error` and `Last_SQL_Error`.
