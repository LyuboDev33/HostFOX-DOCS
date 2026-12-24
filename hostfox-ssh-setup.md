# HostFox — SSH setup for new VPS machines

## 1. How it works (in simple words)

The Laravel app on Hostinger shared hosting is the controller. It connects to our VPS machines through SSH to manage LXC containers, websites and databases.

Think of the private key as HostFox's key and each VPS as a door. We give each new VPS permission to accept that key.

There are two separate checks:
- The VPS must trust HostFox's public authentication key (authorized_keys).
- HostFox must trust the VPS's own host key (known_hosts).

Both checks must pass. No password is needed after that.

## 2. Hostinger setup — already done, only once

We generated an ED25519 authentication key on the server where Laravel runs, not inside the Laravel project:

```bash
ssh-keygen -t ed25519 -C "hostfox-production"
```

We accepted the suggested filename and left the passphrase empty for unattended automation.

The files are:
- Private key: `/home/u230520714/.ssh/id_ed25519`
- Public key: `/home/u230520714/.ssh/id_ed25519.pub`

Never share the private key or put it in public_html, Git or the database. Keep it readable only by the hosting account (chmod 600).

Production Laravel .env:

```dotenv
SSH_PRIVATE_KEY=/home/u230520714/.ssh/id_ed25519
```

Local Mac .env:

```dotenv
SSH_PRIVATE_KEY=/Users/user/.ssh/hostfox_key
```

The Laravel methods persistentSSH() and persistentPhpMyAdminSSH() use this path as the SSH -i argument. If using Laravel config caching, read this environment variable through a config file instead of calling env() directly inside a service.

Do not generate a new authentication key every time you purchase a VPS.

## 3. Every new VPS — repeat these steps

### Step A: Get HostFox's public key

On Hostinger shared hosting (not on the new VPS):

```bash
cat ~/.ssh/id_ed25519.pub
```

Copy the entire line beginning with ssh-ed25519. This is safe to copy. Never copy the file without the .pub extension.

### Step B: Give the VPS permission to accept HostFox

Open the new VPS using the provider's trusted console and log in as root.

```bash
mkdir -p /root/.ssh
chmod 700 /root/.ssh
nano /root/.ssh/authorized_keys
```

Paste the public key from Step A onto a new line. Leave any existing keys intact. Save using Ctrl+O, Enter and Ctrl+X.

```bash
chmod 600 /root/.ssh/authorized_keys
```

There is no need to restart SSH. Root public-key login must be permitted by the VPS's SSH configuration.

### Step C: Check the real VPS fingerprint

Still on the new VPS, run:

```bash
ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub
```

Copy the SHA256 fingerprint. This is the VPS's own identity, NOT the HostFox authentication key. The VPS normally already has this host key; do not replace it.

### Step D: Tell HostFox to trust the new VPS

Return to the Hostinger terminal. Replace NEW_VPS_IP with the actual new VPS IP:

```bash
ssh -i ~/.ssh/id_ed25519 -o StrictHostKeyChecking=ask root@NEW_VPS_IP
```

Compare the displayed fingerprint with the one from Step C.

Only if they match, type yes. SSH saves the verified host key in Hostinger's ~/.ssh/known_hosts file. If the fingerprints differ, stop and investigate.

If login succeeds, type exit to return to Hostinger.

### Step E: Test the exact connection Laravel needs

From Hostinger:

```bash
ssh -i ~/.ssh/id_ed25519 -o IdentitiesOnly=yes -o BatchMode=yes -o StrictHostKeyChecking=yes -o ConnectTimeout=10 -p 22 root@NEW_VPS_IP "hostname"
```

Expected result: the new VPS hostname, without any password prompt.

If the VPS uses a different SSH port, use that port in both SSH commands (add -p PORT in Step D).

### Step F: Register the new VPS in HostFox

Add the VPS to the Laravel database/admin panel using its IP address (host), SSH port, username and hosting capacity. Set the available/full status as appropriate. The Laravel service will select the target VPS dynamically.

No new .env variable, private key or PHP code is required for every VPS.

This guide covers SSH onboarding only; LXD, the template container, reverse proxy and other hosting services still need their own setup.

## 4. Troubleshooting

| Error | Meaning / fix |
| --- | --- |
| Identity file not accessible | The private key path is wrong on the machine running Laravel. Use the Hostinger path in production. |
| No ED25519 host key is known / Host key verification failed | Complete Steps C and D. Do not disable strict host verification. |
| Permission denied (publickey) | Check authorized_keys, the public key, SSH username, file permissions and SSH server policy. |
| Password prompt | Key authentication has not succeeded. Check Step B; do not rely on an interactive password in Laravel. |
| Connection timed out | Check IP, SSH port, firewall and network connectivity. |

## 5. Checklist for future VPS purchases

- [ ] Copy HostFox public key into the VPS's authorized_keys.
- [ ] Check the VPS host fingerprint in the provider console.
- [ ] Register the verified VPS host key on Hostinger.
- [ ] Run the password-free hostname test.
- [ ] Register VPS details in HostFox.
- [ ] Complete the hosting infrastructure setup.

## Security note

This documents our current root-based setup. Before scaling, use a dedicated automation user with narrowly scoped administrative permissions, rather than unrestricted root access. A stolen HostFox private key could otherwise compromise every VPS that trusts it. Keep the key secure and rotate it if compromised. Never log private keys or database passwords.

Reference: https://man.openbsd.org/ssh_config and https://man.openbsd.org/sshd
