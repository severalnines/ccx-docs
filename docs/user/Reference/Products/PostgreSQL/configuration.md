# Configuration

CCX sets the PostgreSQL configuration when it deploys a datastore. You can change some parameters with a parameter group. CCX manages all other parameters, because they affect replication, backups and the stability of the datastore.

## Parameters you can change

To change these parameters, create a parameter group and assign it to the datastore. See [Parameter groups](../../../Howto/Parameter-group.md). The parameter group shows the default, minimum and maximum value of each parameter.

- `autovacuum`
- `autovacuum_naptime`
- `autovacuum_work_mem`
- `checkpoint_timeout`
- `deadlock_timeout`
- `effective_io_concurrency`
- `lock_timeout`
- `log_min_duration_statement`
- `log_statement`
- `max_parallel_workers`
- `max_parallel_workers_per_gather`
- `max_wal_senders`
- `max_wal_size`
- `min_wal_size`
- `parallel_setup_cost`
- `parallel_tuple_cost`
- `random_page_cost`
- `statement_timeout`
- `wal_keep_size`

The **Create new DB parameter group** dialog shows the current list for the version you select.

## Parameters set by CCX

| Parameter | Value |
|---|---|
| `wal_level` | `replica` |
| `hot_standby` | `on` |
| `archive_mode` | `always` |
| `max_connections` | Depends on the instance size. See [Max connections](#max-connections). |
| `shared_buffers` | 25% of the instance memory |
| `effective_cache_size` | 75% of the instance memory |
| `maintenance_work_mem` | 1/16 of the instance memory |
| `work_mem` | Set by CCX based on the instance memory and `max_connections` |

## Max connections

The maximum number of connections depends on the memory of the instance:

| Instance memory | `max_connections` |
|---|---|
| 4 GiB or less | 100 |
| 8 GiB | 200 |
| 16 GiB | 400 |
| 32 GiB | 800 |
| 64 GiB or more | 1000 |

To allow more connections, move the primary to a larger instance:

1. Add a replica with a larger instance size. See [Scale a datastore](../../../Howto/Scale-a-Datastore.md).
2. Promote the new replica to be the primary. See [Promote a replica](../../../Howto/Promote-a-replica.md).
3. Optionally, remove the replicas with the smaller instance size.

## Archive mode

All nodes run with `archive_mode=always`. CCX uses the archived write-ahead log (WAL) for point-in-time recovery. See [Backup](backup.md).

## Autovacuum

Autovacuum is on by default, with the PostgreSQL default settings. You can change `autovacuum`, `autovacuum_naptime` and `autovacuum_work_mem` with a parameter group. For more information, see [Automatic vacuuming](https://www.postgresql.org/docs/current/runtime-config-autovacuum.html) in the PostgreSQL documentation.
