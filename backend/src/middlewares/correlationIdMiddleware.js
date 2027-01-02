import { v4 as uuidv4 } from 'uuid';
import { AsyncLocalStorage } from 'async_hooks';

export const asyncLocalStorage = new AsyncLocalStorage();

export const attachCorrelationId = (req, res, next) => {
    const correlationId = uuidv4(); // generate a new correlation Id for each new request
    req.headers['X-Correlation-ID'] = correlationId; // set the newly generated correlation Id in the req headers

    // store the correlation Id in the async local storage for this request
    asyncLocalStorage.run({ correlationId }, () => {
        next(); // chain of async operations will have access to the correlation Id through asyncLocalStorage.getStore().correlationId
    })
}

export const getCorrelationId = () => {
    const correlationId = asyncLocalStorage.getStore()?.correlationId || `correlationId not found`;
    return correlationId;
}