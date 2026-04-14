/**
 * Logger utility for consistent logging across frontend
 */
class Logger {
    static INFO = 'info';
    static WARN = 'warn';
    static ERROR = 'error';
    static SUCCESS = 'success';

    static log(type, title, message) {
        const timestamp = new Date().toLocaleTimeString('en-US');
        const prefix = {
            [Logger.INFO]: '📋',
            [Logger.WARN]: '⚠️',
            [Logger.ERROR]: '❌',
            [Logger.SUCCESS]: '✅'
        }[type] || '📝';

        console.log(`${prefix} [${timestamp}] ${title}: ${message}`);
    }

    static info(title, message) {
        this.log(this.INFO, title, message);
    }

    static warn(title, message) {
        this.log(this.WARN, title, message);
    }

    static error(title, message) {
        this.log(this.ERROR, title, message);
    }

    static success(title, message) {
        this.log(this.SUCCESS, title, message);
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = Logger;
} else {
    window.Logger = Logger;
}
