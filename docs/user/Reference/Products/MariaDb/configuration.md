# Configuration

CCX sets the MariaDB parameters on this page when it deploys a datastore. Some values depend on the instance size.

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

### innodb_log_file_size

- 1024 MB if `innodb_buffer_pool_size` is 8192 MB or more.
- 512 MB if `innodb_buffer_pool_size` is 1024 MB or more.
- Smaller if `innodb_buffer_pool_size` is less than 1024 MB.

### InnoDB options

| Parameter | Value |
| --- | --- |
| innodb_buffer_pool_size | Depends on instance size |
| innodb_log_file_size | Depends on instance size |
| innodb_data_file_path | Depends on instance size |
| innodb_flush_log_at_trx_commit | 2 |
| innodb_file_per_table | 1 |
| innodb_read_io_threads | 4 |
| innodb_write_io_threads | 4 |
| innodb_doublewrite | 1 |
| innodb_flush_method | O_DIRECT |
| innodb_autoinc_lock_mode | 2 |
| innodb_stats_on_metadata | 0 |
| default_storage_engine | InnoDB |

MariaDB 10.6 and later have no `innodb_buffer_pool_instances` or `innodb_thread_concurrency` parameter, and MariaDB has no `innodb_redo_log_capacity` parameter. The redo log size is set with `innodb_log_file_size`.

## General options

A parameter group overrides the values in this table for the parameters it sets.

| Parameter | Value |
| --- | --- |
| max_connections | Depends on instance size |
| tmp_table_size | 64M |
| max_heap_table_size | 64M |
| max_allowed_packet | 512M. You can raise it up to 1G with a parameter group. |
| sort_buffer_size | 256K |
| read_buffer_size | 256K |
| read_rnd_buffer_size | 512K |
| memlock | 0 |
| sysdate_is_now | 1 |
| thread_cache_size | 512 |
| table_open_cache | 1024 |
| lower_case_table_names | 0 |

## Storage

We recommend at most 100 GB of storage per GB of RAM. For example, an instance with 4 GB of RAM should have at most 400 GB of storage. CCX does not enforce this recommendation.
