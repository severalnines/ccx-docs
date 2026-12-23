# Configuration

CCX sets the MySQL parameters on this page when it deploys a datastore. Some values depend on the instance size.

## Parameters you can change

You can change some parameters with a parameter group, for example `sql_mode`, `max_allowed_packet`, `wait_timeout` and `require_secure_transport`. The **DB Parameters** tab of the project lists every parameter you can change, with its default, minimum and maximum values. See [Parameter groups](../../../Howto/Parameter-group.md).

You cannot change `max_connections` or the InnoDB settings. CCX sets them from the instance size, and other values can make the datastore unstable.

## max_connections

- 75 connections per GB of RAM.
- Example: an instance with 4 GB of RAM has 300 connections.

## InnoDB settings

### innodb_buffer_pool_size

- 50% of RAM if the instance has more than 4 GB of RAM.
- 25% of RAM if the instance has 4 GB of RAM or less.

### innodb_redo_log_capacity

The redo log size is 8G. From MySQL 8.0.30, `innodb_redo_log_capacity` sets the redo log size and replaces `innodb_log_file_size` and `innodb_log_files_in_group`.

### InnoDB options

| Parameter | Value |
| --- | --- |
| innodb_buffer_pool_size | Depends on instance size |
| innodb_buffer_pool_instances | Depends on instance size |
| innodb_data_file_path | Depends on instance size |
| innodb_redo_log_capacity | 8G |
| innodb_flush_log_at_trx_commit | 2 |
| innodb_file_per_table | 1 |
| innodb_read_io_threads | 4 |
| innodb_write_io_threads | 4 |
| innodb_doublewrite | 1 |
| innodb_thread_concurrency | 0 |
| innodb_flush_method | O_DIRECT |
| innodb_autoinc_lock_mode | 2 |
| innodb_stats_on_metadata | 0 |
| default_storage_engine | InnoDB |

## General options

A parameter group overrides the values in this table for the parameters it sets.

| Parameter | Value |
| --- | --- |
| max_connections | Depends on instance size |
| tmp_table_size | 64M |
| max_heap_table_size | 64M |
| max_allowed_packet | 1G. A parameter group can set it from 512M to 1G. |
| sort_buffer_size | 256K |
| read_buffer_size | 256K |
| read_rnd_buffer_size | 512K |
| memlock | 0 |
| sysdate_is_now | 1 |
| thread_cache_size | 512 |
| table_open_cache | 4000 on Primary / Replicas (console: **Master / Replicas**), 1024 on Multi-Primary (console: **Multi-Master**) |
| table_open_cache_instances | 16 on Primary / Replicas |
| lower_case_table_names | 0 |

## Storage

We recommend at most 100 GB of storage per GB of RAM. For example, an instance with 4 GB of RAM should have at most 400 GB of storage. CCX does not enforce this recommendation.
