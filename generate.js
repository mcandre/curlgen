function refresh() {
    const settings = {
        acceptedProtocols: document.getElementById('accepted-protocols').value,
        bypassAliases: document.getElementById('bypass-aliases').checked,
        filePath: document.getElementById('file-path').value,
        followRedirects: document.getElementById('follow-redirects').checked,
        minimumTLSVersion: document.getElementById('minimum-tls-version').value,
        pipe: document.getElementById('pipe').checked,
        reportFailures: document.getElementById('report-failures').checked,
        shell: document.getElementById('shell').value,
        showErrors: document.getElementById('show-errors').checked,
        silent: document.getElementById('silent').checked,
        url: document.getElementById('url').value,
    };

    let pre = document.getElementById('command');

    if (!validate(settings)) {
        pre.textContent = 'echo \'invalid settings\'';
        return;
    }

    const u = new URL(settings.url);
    let downloadBasename = u.pathname.split('/').filter(Boolean).pop();
    let filePath = '';

    if (settings.filePath !== '') {
        filePath = settings.filePath;
    }

    let cmd = '';

    if (settings.bypassAliases) {
        cmd += '\\';
    }

    cmd += 'curl';

    if (settings.acceptedProtocols.length !== 0) {
        cmd += ` --proto \'${settings.acceptedProtocols}\'`;
    }

    if (settings.minimumTLSVersion.length !== 0) {
        cmd += ` --tlsv${settings.minimumTLSVersion}`;
    }

    let shortFlags = [];

    if (settings.silent) {
        shortFlags.push('s');
    }

    if (settings.showErrors) {
        shortFlags.push('S');
    }

    if (settings.followRedirects) {
        shortFlags.push('L');
    }

    if (settings.reportFailures) {
        shortFlags.push('f');
    }

    if (shortFlags.length !== 0) {
        cmd += ` -`;

        for (const shortFlag of shortFlags) {
            cmd += shortFlag;
        }
    }

    if (settings.pipe) {
        cmd += ` ${settings.url} | ${settings.shell}`;
    } else if (filePath == '') {
        cmd += `O ${settings.url}`;
        cmd += `\n${settings.shell} ${downloadBasename}`;
    } else {
        cmd += `o ${filePath} ${settings.url}`;
        cmd += `\n${settings.shell} ${filePath}`;
    }

    pre.textContent = cmd;
}

function validate(settings) {
    const url_field = document.getElementById('url');
    const shell_field = document.getElementById('shell');
    let valid = true;

    try {
        const u = new URL(settings.url);

        if (u.pathname.endsWith('/')) {
            throw new Error('invalid url');
        }
    } catch {
        valid = false;
        url_field.classList.add('is-invalid');
    }

    if (settings.shell === '') {
        valid = false;
        shell_field.classList.add('is-invalid');
    }

    if (valid) {
        url_field.classList.remove('is-invalid');
        shell_field.classList.remove('is-invalid');
        return true;
    }

    return false;
}

const form = document.getElementById('curl-settings');
form.addEventListener('input', refresh);
document.addEventListener('DOMContentLoaded', refresh);
