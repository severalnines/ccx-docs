# Limitations

This page lists the limitations of MySQL datastores in CCX.

## Privileges

The `ccxadmin` user is not a superuser. It has no `SUPER` privilege, and it cannot change the `mysql` and `sys` system databases. Admin users that you create on the **Users** tab have privileges only on the database you select for them. See [User management](User-Management.md) for the full list of privileges.

Because of this, loading a dump that contains `DEFINER` clauses for other users fails with `ERROR 1227`. Remove the `DEFINER` clauses before you load the dump. See [Export data or copy it to another datastore](../../../Howto/Export-Data.md).

## System databases

Do not import, replicate or restore the `mysql`, `sys`, `performance_schema` or `information_schema` databases into a datastore. They hold the users and the state that CCX needs to manage the datastore. If replication or an import changes them, the datastore can stop working and you must create it again.

## Multi-Primary

A Multi-Primary datastore (shown as **Multi-Master** in the console) runs Percona XtraDB Cluster, which uses Galera replication.

- Every table must have a primary key.
- Use the InnoDB storage engine. Galera replicates only InnoDB tables, so MyISAM tables are not suitable.
- The datastore must have an odd number of nodes. By default, 1 or 3.

See also the [Percona XtraDB Cluster limitations](https://docs.percona.com/percona-xtradb-cluster/8.4/limitation.html).

## Parameters

You cannot change `max_connections` or the InnoDB settings. You can change only the parameters that a parameter group lists. See [Configuration](configuration.md).

## Storage

When the disk is 90% full or more, the datastore becomes read-only. Turn on **Auto scaling storage size** on the **Settings** tab, or increase the storage size before the disk fills up. See [Scale a datastore](../../../Howto/Scale-a-Datastore.md).
