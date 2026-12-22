# TLS connections

MySQL datastores in CCX accept encrypted (TLS) connections. This page describes the client SSL modes that CCX supports, how to require TLS on the server side, and the TLS versions the server accepts.

## SSL modes

CCX supports these two values of the MySQL client option `--ssl-mode`:

| Mode | What it does |
| --- | --- |
| `REQUIRED` | The client connects only over TLS. It does not check the server certificate. |
| `VERIFY_CA` | The client connects only over TLS and checks that the server certificate is signed by the CA certificate you give it. If the check fails, the client does not connect. |

### Download the CA certificate

You need the CA certificate of the datastore for `VERIFY_CA` mode.

1. Open the datastore and go to the **Settings** tab, then **General**.
2. Under **Authentication**, click **Download** next to **CA Certificate**.
3. Save the file on the client host, for example as `ca.pem`.

### Connect with an SSL mode

Connect in `REQUIRED` mode:

```bash
mysql --ssl-mode=REQUIRED -u <USERNAME> -p -h <DATASTORE_HOST>
```

Connect in `VERIFY_CA` mode:

```bash
mysql --ssl-mode=VERIFY_CA --ssl-ca=ca.pem -u <USERNAME> -p -h <DATASTORE_HOST>
```

`<DATASTORE_HOST>` is the primary or replica host from the **Nodes** tab. `ca.pem` is the CA certificate you downloaded.

## require_secure_transport

The `require_secure_transport` server parameter controls whether the datastore accepts unencrypted connections. To change it, set it in a parameter group and apply the group to the datastore. See [Parameter groups](../../../Howto/Parameter-group.md).

| Value | Effect |
| --- | --- |
| `OFF` | Default. The server accepts unencrypted connections, for legacy applications that do not support TLS. A client still uses TLS unless TLS is turned off on the client. |
| `ON` | Recommended. The server rejects connections that do not use TLS. |

### Examples

The examples connect as `ccxadmin` to the `ccxdb` database and run the `\s` (status) command of the `mysql` client. The `SSL` line shows whether the connection uses TLS.

#### TLS turned off on the client, require_secure_transport OFF

```bash
mysql -uccxadmin -p -h <DATASTORE_HOST> -P3306 ccxdb --ssl-mode=DISABLED
```

The connection is not encrypted:

```text
mysql> \s
--------------
...
Connection id:      52
Current database:   ccxdb
Current user:       ccxadmin@...
SSL:                Not in use
Current pager:      stdout
...
```

#### TLS preferred on the client, require_secure_transport OFF

```bash
mysql -uccxadmin -p -h <DATASTORE_HOST> -P3306 ccxdb --ssl-mode=PREFERRED
```

The connection is encrypted:

```text
mysql> \s
--------------
...
Connection id:      52
Current database:   ccxdb
Current user:       ccxadmin@...
SSL:                Cipher in use is TLS_AES_256_GCM_SHA384
Current pager:      stdout
...
```

#### TLS turned off on the client, require_secure_transport ON

```bash
mysql -uccxadmin -p -h <DATASTORE_HOST> -P3306 ccxdb --ssl-mode=DISABLED
```

The server rejects the connection:

```text
ERROR 3159 (08004): Connections using insecure transport are prohibited while --require_secure_transport=ON.
```

#### TLS preferred or required on the client, require_secure_transport ON

```bash
mysql -uccxadmin -p -h <DATASTORE_HOST> -P3306 ccxdb --ssl-mode=REQUIRED
```

The connection is encrypted. `--ssl-mode=PREFERRED` gives the same result:

```text
mysql> \s
--------------
...
Connection id:      52
Current database:   ccxdb
Current user:       ccxadmin@...
SSL:                Cipher in use is TLS_AES_256_GCM_SHA384
Current pager:      stdout
...
```

## tls_version

The server accepts these TLS versions by default:

| Parameter | Value |
| --- | --- |
| tls_version | TLSv1.2,TLSv1.3 |
