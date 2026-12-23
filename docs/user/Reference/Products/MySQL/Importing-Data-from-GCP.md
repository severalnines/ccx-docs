# Importing data from Google Cloud SQL

This procedure imports data from Google Cloud SQL for MySQL into a MySQL datastore in CCX. It loads a dump of the Cloud SQL database into the datastore, then keeps the datastore up to date with replication until you move your applications.

On this page:

- The **Cloud SQL source** is the Cloud SQL primary instance you import from.
- The **CCX primary** is the primary node of the CCX datastore you import into.

![Replication from the primary instance in Google Cloud SQL to the primary of a CCX datastore](../../../images/gcp-to-ccx-replication.png)

:::note

To copy the data without replication, follow only [Create a dump of the Cloud SQL source](#create-a-dump-of-the-cloud-sql-source) and [Load the dump on the CCX primary](#load-the-dump-on-the-ccx-primary), and leave out `--source-data`. [Export data or copy it to another datastore](../../../Howto/Export-Data.md) describes the dump options.

:::

Practice the procedure a few times before you do the real migration.

## Prerequisites

- A MySQL datastore in CCX in the **Available** state. The datastore can run a newer MySQL version than the Cloud SQL source, for example MySQL 8.4 for a source on MySQL 8.0.
- The primary host of the datastore and the `ccxadmin` password, from the **Nodes** tab.
- The Cloud SQL source has a public IP address.
- Point-in-time recovery is turned on for the Cloud SQL source, so that it writes binary logs.
- The **Authorized networks** of the Cloud SQL source include the IP address of the CCX primary. To find the IP address, run:

    ```bash
    dig +short <PRIMARY_HOST>
    ```

- The host where you run `mysqldump` and `mysql` can connect to both the Cloud SQL source and the CCX primary. Add it as a trusted source in the CCX datastore firewall. See [Firewall](../../../Howto/Firewall.md).
- `mysqldump` 8.0.26 or later. Older versions use `--master-data` instead of `--source-data`.

## Create a replication user on the Cloud SQL source

Run on the Cloud SQL source:

```sql
CREATE USER 'repluser'@'%' IDENTIFIED BY '<REPL_PASSWORD>';
GRANT REPLICATION SLAVE, REPLICATION CLIENT ON *.* TO 'repluser'@'%';
```

## Point the CCX primary to the Cloud SQL source

Run on the CCX primary:

```sql
CHANGE REPLICATION SOURCE TO
  SOURCE_HOST='<CLOUD_SQL_IP>',
  SOURCE_PORT=3306,
  SOURCE_USER='repluser',
  SOURCE_PASSWORD='<REPL_PASSWORD>',
  SOURCE_SSL=1;
```

`<CLOUD_SQL_IP>` is the public IP address of the Cloud SQL source. The binary log file and position are not set here. The dump sets them in a later step.

## Create a replication filter on the CCX primary

The filter stops replication from changing the system databases of the datastore. Add any other database you do not want to replicate to the list. Run on the CCX primary:

```sql
CHANGE REPLICATION FILTER REPLICATE_IGNORE_DB=(mysql, sys, performance_schema);
```

:::danger

If replication changes the system databases of the datastore, the datastore can stop working and you must create it again.

:::

## Create a dump of the Cloud SQL source

The dump must contain only your application databases. Never include `mysql`, `sys`, `performance_schema` or `information_schema`. In this example, the dump contains the databases `prod` and `crm`:

```bash
mysqldump -h <CLOUD_SQL_IP> -u root -p --databases prod crm --triggers --routines --events \
  --set-gtid-purged=OFF --source-data --single-transaction > dump.sql
```

`root` is the default admin user of Cloud SQL. Use another user if it has the privileges to dump the databases.

`--source-data` adds a `CHANGE REPLICATION SOURCE TO` statement with the binary log file and position of the dump. When you load the dump, this statement sets the start position for replication.

Wait until the dump is complete.

## Load the dump on the CCX primary

1. Remove the `DEFINER` clauses from the dump. Otherwise loading stored procedures, triggers, events and views fails with `ERROR 1227`:

    ```bash
    sed -E '/^(CREATE|\/\*![0-9]+ CREATE\*\/|\/\*![0-9]+ DEFINER=)/ s/ DEFINER=`[^`]*`@`[^`]*`//' dump.sql > dump-nodefiner.sql
    ```

2. Load the dump:

    ```bash
    mysql -h <PRIMARY_HOST> -u ccxadmin -p < dump-nodefiner.sql
    ```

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

4. Repeat `SHOW REPLICA STATUS\G` until `Seconds_Behind_Source` is `0`. The CCX primary then has all changes from the Cloud SQL source.

## Move your applications

1. Stop all writes to the Cloud SQL source.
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
- The **Authorized networks** of the Cloud SQL source include the IP address of the CCX primary.
- `SOURCE_HOST` is the correct public IP address of the Cloud SQL source.
- The replication user exists on the Cloud SQL source and the password is correct.
- The dump is recent, and the Cloud SQL source still has the binary log file from the dump.

`SHOW REPLICA STATUS\G` shows the last error in `Last_IO_Error` and `Last_SQL_Error`.
