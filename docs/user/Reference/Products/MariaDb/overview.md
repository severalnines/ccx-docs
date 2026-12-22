# Overview

CCX offers MariaDB in two configurations:

- **Primary / Replicas**: MariaDB replication with one primary and up to four replicas.
- **Multi-Primary**: MariaDB Cluster (Galera), where every node accepts writes.

Use Primary / Replicas for general-purpose applications. Use Multi-Primary only if you migrate an application that already runs on MariaDB Cluster.

If you are new to MariaDB Cluster, read the [MariaDB Galera Cluster known limitations](https://mariadb.com/docs/galera-cluster/reference/mariadb-galera-cluster-known-limitations) and the [MariaDB Galera Cluster documentation](https://mariadb.com/docs/galera-cluster) first. They help you decide if your application can benefit from it. Every table in a Multi-Primary datastore must have a primary key.

Primary / Replicas uses standard asynchronous MariaDB replication based on GTIDs.

For the MariaDB versions that CCX offers, see [Supported databases](../../Supported-Databases.md).

## Scaling

You can scale storage and nodes while the datastore is online. See [Scale a datastore](../../../Howto/Scale-a-Datastore.md).

### Nodes (horizontal)

- A datastore has at most five database nodes.
- A Multi-Primary datastore must have an odd number of nodes: 1, 3 or 5.

### Nodes (vertical)

You cannot change the instance type of an existing node. To move to a larger instance type, add nodes with the larger instance type, then remove the smaller nodes.

### Storage

- The maximum storage size depends on the cloud provider and the instance size.
- You can increase the storage size. You cannot decrease it.

## Further reading

- [Backup](Backup.md)
- [Restore](restore.md)
- [Configuration](configuration.md)
- [Importing data](Importing-Data.md)
- [TLS connections](TLS-Connection.md)
- [Limitations](limitations.md)
