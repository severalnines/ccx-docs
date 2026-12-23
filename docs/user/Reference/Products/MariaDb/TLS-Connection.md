# TLS connections

MariaDB datastores in CCX accept encrypted (TLS) connections. This page describes how to connect with TLS from the `mariadb` command-line client, how to require TLS on the server side, and the TLS versions the server accepts.

The MariaDB client has no `--ssl-mode` option. That option belongs to the MySQL client. The MariaDB client uses these options instead:

| Option | What it does |
| --- | --- |
| `--ssl` | Connect over TLS. |
| `--ssl-ca=<FILE>` | The CA certificate to check the server certificate against. |
| `--ssl-verify-server-cert` | Check the server certificate. If the check fails, the client does not connect. |
| `--disable-ssl-verify-server-cert` | Do not check the server certificate. Needed from MariaDB 11.4 to connect without a CA certificate. |
| `--skip-ssl` | Do not use TLS. |

:::note

From MariaDB 11.4, the `mariadb` client uses TLS and checks the server certificate by default. Older clients use TLS only if you pass `--ssl` or another TLS option.

:::

## Download the CA certificate

You need the CA certificate of the datastore to check the server certificate.

1. Open the datastore and go to the **Settings** tab, then **General**.
2. Under **Authentication**, click **Download** next to **CA Certificate**.
3. Save the file on the client host, for example as `ca.pem`.

## Connect with TLS

Connect over TLS without checking the server certificate. From MariaDB 11.4, the client checks the certificate by default, so turn the check off explicitly:

```bash
mariadb --ssl --disable-ssl-verify-server-cert -u <USERNAME> -p -h <DATASTORE_HOST>
```

Connect over TLS and check the server certificate against the CA certificate:

```bash
mariadb --ssl --ssl-ca=ca.pem --ssl-verify-server-cert -u <USERNAME> -p -h <DATASTORE_HOST>
```

`<DATASTORE_HOST>` is the primary or replica host from the **Nodes** tab. `ca.pem` is the CA certificate you downloaded.

To check that a session uses TLS, run:

```sql
SHOW SESSION STATUS LIKE 'Ssl_cipher';
```

A non-empty `Value`, for example `TLS_AES_256_GCM_SHA384`, means the connection is encrypted. An empty value means it is not.

## require_secure_transport

The `require_secure_transport` server parameter controls whether the datastore accepts unencrypted connections. To change it, set it in a parameter group and apply the group to the datastore. See [Parameter groups](../../../Howto/Parameter-group.md).

| Value | Effect |
| --- | --- |
| `OFF` | Default. The server accepts unencrypted connections, for legacy applications that do not support TLS. |
| `ON` | Recommended. The server rejects connections that do not use TLS. |

With `require_secure_transport=ON`, a client that connects with `--skip-ssl` gets an error that contains:

```text
Connections using insecure transport are prohibited while --require_secure_transport=ON.
```

## tls_version

The server accepts these TLS versions by default:

| Parameter | Value |
| --- | --- |
| tls_version | TLSv1.2,TLSv1.3 |
