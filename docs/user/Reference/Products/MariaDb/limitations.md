# Limitations

This page lists the limitations of MariaDB datastores in CCX.

## Privileges

The MariaDB privilege system is less fine-grained than the MySQL one. For this reason, the `ccxadmin` user has fewer global privileges in MariaDB than in MySQL.

### Global privileges (`*.*`)

- CREATE USER, REPLICATION SLAVE, REPLICATION SLAVE ADMIN, SLAVE MONITOR

### Privileges on databases created from CCX

- ALL PRIVILEGES WITH GRANT OPTION

`ccxadmin` has these privileges on `ccxdb` and on the databases you create on the **Databases** tab of the datastore. It cannot create databases with SQL. Create each database on the **Databases** tab first. See [Database management](../../../Howto/Database-Db-management.md). After that, `ccxadmin` can create users and grant them privileges on the database with the `mariadb` client.

## System databases

Do not import, replicate or restore the `mysql`, `sys`, `performance_schema` or `information_schema` databases into a datastore. They hold the users and the state that CCX needs to manage the datastore. If replication or an import changes them, the datastore can stop working and you must create it again.

## Multi-Primary

A Multi-Primary datastore (shown as **Multi-Master** in the console) runs MariaDB Cluster, which uses Galera replication.

- Every table must have a primary key.
- Use the InnoDB storage engine. MyISAM tables are not suitable for Galera replication.
- The datastore must have an odd number of nodes. By default, 1 or 3.

See also the [MariaDB Galera Cluster known limitations](https://mariadb.com/docs/galera-cluster/reference/mariadb-galera-cluster-known-limitations).

## Parameters

You cannot change `max_connections` or the InnoDB settings. You can change only the parameters that a parameter group lists. See [Configuration](configuration.md).

## Storage

When the disk is 90% full or more, the datastore becomes read-only. Turn on **Auto scaling storage size** on the **Settings** tab, or increase the storage size before the disk fills up. See [Scale a datastore](../../../Howto/Scale-a-Datastore.md).
