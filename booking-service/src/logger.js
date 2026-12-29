const {AsyncLocalStorage} = require('async_hooks');

const context = new AsyncLocalStorage();
const requestId = () => context.getStore();

const log = (level, data) => 
    console.log(JSON.stringify({
        time: new Date().toISOString(), level, service: 'booking-service', requestId: requestId(), ...data,
    }));

module.exports = {context, requestId, log};