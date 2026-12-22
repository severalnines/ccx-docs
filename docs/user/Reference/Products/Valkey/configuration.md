# Configuration

This page describes how CCX configures Valkey datastores.

## Volume size

Valkey is an in-memory database. CCX sets the volume size to twice the amount of RAM of the instance. Because of this:

- You cannot choose the storage size in the deploy wizard.
- You cannot extend the storage or change the volume type later.

To get more memory and storage, deploy the datastore on a larger instance size.

## Persistence

CCX configures Valkey to persist data with both the append-only file (AOF) and RDB snapshots:

| Parameter | Value |
|---|---|
| `appendonly` | `yes` |
| `appendfsync` | `everysec` |
| `aof-use-rdb-preamble` | `yes` |

The other AOF and RDB settings use the Valkey defaults. With `appendfsync everysec`, Valkey writes the AOF to disk once per second, so a crash can lose up to about one second of writes.

For more information, see [Persistence](https://valkey.io/topics/persistence/) in the Valkey documentation.

## Parameters you can change

You can change the `timeout` parameter with a parameter group. It closes a client connection after the client has been idle for the given number of seconds. `0` turns it off. See [Parameter groups](../../../Howto/Parameter-group.md).
