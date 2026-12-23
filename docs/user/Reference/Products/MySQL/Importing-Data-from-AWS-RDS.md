# Importing data from Amazon RDS

This procedure imports data from Amazon RDS for MySQL into a MySQL datastore in CCX. It loads a dump of the RDS database into the datastore, then keeps the datastore up to date with replication until you move your applications.

On this page:

- The **RDS source** is the RDS instance that accepts writes, the writer instance in Amazon's terms.
- The **CCX primary** is the primary node of the CCX datastore you import into.

![Replication from the writer instance in Amazon RDS to the primary of a CCX datastore](../../../images/mysql-rds-to-ccx-replication.png)

:::warning

Amazon RDS does not allow `FLUSH TABLES WITH READ LOCK`. `mysqldump --source-data` needs this lock to record the binary log position, so it fails on RDS with an error like this:

```text
mysqldump: Couldn't execute 'FLUSH TABLES WITH READ LOCK': Access denied for user 'admin'@'%' (using password: YES) (1045)
```

A plain `mysqldump --single-transaction` works, but it does not record the binary log position. This procedure therefore reads the position by hand, and you must stop writes to the RDS source yourself from the moment you read the position until the dump is complete. Plan for this downtime.

An RDS read replica cannot be used as the source, because it does not support the GTID settings this procedure needs.

:::

:::note

To copy the data without replication, follow only [Create a dump of the RDS source](#create-a-dump-of-the-rds-source) and [Load the dump on the CCX primary](#load-the-dump-on-the-ccx-primary). [Export data or copy it to another datastore](../../../Howto/Export-Data.md) describes the dump options.

:::

Practice the procedure a few times before you do the real migration.

## Prerequisites

- A MySQL datastore in CCX in the **Available** state. The datastore can run a newer MySQL version than the RDS source, for example MySQL 8.4 for an RDS source on MySQL 8.0.
- The primary host of the datastore and the `ccxadmin` password, from the **Nodes** tab.
- The endpoint of the RDS source, from the Amazon RDS console.
- Automated backups are turned on for the RDS source, so that it writes binary logs.
- The RDS source has `gtid_mode=ON` and `enforce_gtid_consistency=ON`. CCX runs with `gtid_mode=ON`, so replication from a source without GTIDs stops at the first anonymous transaction. If you cannot turn GTIDs on on the RDS source, add `ASSIGN_GTIDS_TO_ANONYMOUS_TRANSACTIONS=LOCAL` to `CHANGE REPLICATION SOURCE TO`.
  RDS sets `gtid_mode` to `OFF` by default. Change it in the DB parameter group of the RDS source.
- The security group of the RDS source allows the IP address of the CCX primary on port 3306. To find the IP address, run:

    ```bash
    dig +short <PRIMARY_HOST>
    ```

- The host where you run `mysqldump` and `mysql` can connect to both the RDS source and the CCX primary. Add it as a trusted source in the CCX datastore firewall. See [Firewall](../../../Howto/Firewall.md).

## Keep the binary logs on the RDS source

RDS deletes binary logs quickly by default. Keep them long enough for the dump, the load and the start of replication. For example, to keep them for 24 hours, run on the RDS source:

```sql
CALL mysql.rds_set_configuration('binlog retention hours', 24);
```

## Create a replication user on the RDS source

Run on the RDS source:

```sql
CREATE USER 'repluser'@'%' IDENTIFIED BY '<REPL_PASSWORD>';
GRANT REPLICATION SLAVE, REPLICATION CLIENT ON *.* TO 'repluser'@'%';
```

## Stop writes to the RDS source

Use one of these methods:

- Stop the applications that write to the RDS source.
- Set `read_only` to `1` in the DB parameter group of the RDS source. The RDS master user has no `SUPER` privilege, so this blocks writes from all application users.

Keep writes stopped until the dump is complete.

## Read the binary log position

The binary log file and position tell the CCX primary where to start replication. Run on the RDS source:

- MySQL 8.0:

    ```sql
    SHOW MASTER STATUS\G
    ```

- MySQL 8.4 and later:

    ```sql
    SHOW BINARY LOG STATUS\G
    ```

The output looks like this:

```text
*************************** 1. row ***************************
             File: mysql-bin-changelog.000901
         Position: 584
     Binlog_Do_DB:
 Binlog_Ignore_DB:
Executed_Gtid_Set: 3e11fa47-71ca-11e1-9e33-c80aa9429562:1-876
1 row in set (0.02 sec)
```

Write down the values of `File` and `Position`. You need them to start replication.

## Create a dump of the RDS source

The dump must contain only your application databases. Never include `mysql`, `sys`, `performance_schema` or `information_schema`. In this example, the dump contains the databases `prod` and `crm`:

```bash
mysqldump -h <RDS_ENDPOINT> -u admin -p --databases prod crm --triggers --routines --events \
  --set-gtid-purged=OFF --single-transaction > dump.sql
```

`<RDS_ENDPOINT>` is the endpoint of the RDS source. `admin` is the master user of the RDS instance. Use your own if it has another name.

Wait until the dump is complete.

## Allow writes to the RDS source again

Start the applications again, or set `read_only` back to `0` in the DB parameter group of the RDS source. Replication copies the new writes to CCX later.

## Load the dump on the CCX primary

1. Remove the `DEFINER` clauses from the dump. Otherwise loading stored procedures, triggers, events and views fails with `ERROR 1227`:

    ```bash
    sed -E '/^(CREATE|\/\*![0-9]+ CREATE\*\/|\/\*![0-9]+ DEFINER=)/ s/ DEFINER=`[^`]*`@`[^`]*`//' dump.sql > dump-nodefiner.sql
    ```

2. Create a replication filter on the CCX primary. The filter stops replication from changing the system databases of the datastore. Changes RDS makes to its own `mysql.rds_*` tables are not needed either. Add any other database you do not want to replicate to the list:

    ```sql
    CHANGE REPLICATION FILTER REPLICATE_IGNORE_DB=(mysql, sys, performance_schema);
    ```

3. Load the dump:

    ```bash
    mysql -h <PRIMARY_HOST> -u ccxadmin -p < dump-nodefiner.sql
    ```

:::danger

If replication changes the system databases of the datastore, the datastore can stop working and you must create it again.

:::

## Connect the CCX primary to the RDS source

1. Run on the CCX primary. Use the `File` and `Position` values you wrote down:

    ```sql
    CHANGE REPLICATION SOURCE TO
      SOURCE_HOST='<RDS_ENDPOINT>',
      SOURCE_PORT=3306,
      SOURCE_USER='repluser',
      SOURCE_PASSWORD='<REPL_PASSWORD>',
      SOURCE_SSL=1,
      SOURCE_LOG_FILE='mysql-bin-changelog.000901',
      SOURCE_LOG_POS=584;
    ```

2. Start replication:

    ```sql
    START REPLICA;
    ```

3. Check the replication status:

    ```sql
    SHOW REPLICA STATUS\G
    ```

4. Check that both threads run:

    ```text
                 Replica_IO_State: Waiting for source to send event
                              ...
               Replica_IO_Running: Yes
              Replica_SQL_Running: Yes
    ```

5. Repeat `SHOW REPLICA STATUS\G` until `Seconds_Behind_Source` is `0`. The CCX primary then has all changes from the RDS source.

## Move your applications

1. Stop all writes to the RDS source.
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
- The security group of the RDS source allows the IP address of the CCX primary.
- `SOURCE_HOST` is the correct endpoint of the RDS source.
- The replication user exists on the RDS source and the password is correct.
- The dump is recent, and the RDS source still has the binary log file you wrote down.

`SHOW REPLICA STATUS\G` shows the last error in `Last_IO_Error` and `Last_SQL_Error`.
