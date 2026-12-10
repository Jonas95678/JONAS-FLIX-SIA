const db = require('../configuration/firebaseConfig');
const COUNTER_COLLECTION = '_idCounters';

const normalizeAvailable = (values) => [...new Set(
    (Array.isArray(values) ? values : [])
        .map(Number)
        .filter((number) => Number.isInteger(number) && number > 0)
)].sort((a, b) => a - b);

const idPattern = (prefix) => new RegExp(`^${prefix}(\\d+)$`);

const findUsedNumbers = (snapshot, prefix, excludedId = null) => {
    const used = new Set();
    const pattern = idPattern(prefix);
    for (const document of snapshot.docs) {
        if (document.id === excludedId) continue;
        const match = document.id.match(pattern);
        if (match) used.add(Number(match[1]));
    }
    return used;
};

const createRecordWithGeneratedId = async ({ collection, prefix, idField, record }) => {
    return db.runTransaction(async (transaction) => {
        const collectionRef = db.collection(collection);
        const counterRef = db.collection(COUNTER_COLLECTION).doc(prefix);
        const counterSnapshot = await transaction.get(counterRef);
        const counterData = counterSnapshot.exists ? counterSnapshot.data() : {};
        let nextNumber = Number(counterData.nextNumber || counterData.value || 1);
        let available = Array.isArray(counterData.available) ? [...counterData.available] : [];

        if (!counterData.initialized) {
            const existing = await transaction.get(collectionRef);
            const used = findUsedNumbers(existing, prefix);
            const maxUsed = used.size ? Math.max(...used) : 0;
            available = [];
            for (let number = 1; number <= maxUsed; number += 1) {
                if (!used.has(number)) available.push(number);
            }
            nextNumber = maxUsed + 1;
        }

        available = normalizeAvailable(available);
        let generatedId;
        let recordRef;
        let recordSnapshot;
        do {
            const candidate = available.length ? available.shift() : nextNumber++;
            generatedId = `${prefix}${String(candidate).padStart(3, '0')}`;
            recordRef = collectionRef.doc(generatedId);
            recordSnapshot = await transaction.get(recordRef);
        } while (recordSnapshot.exists);

        transaction.set(counterRef, {
            initialized: true,
            nextNumber,
            available,
            revision: Number(counterData.revision || 0) + 1,
        });
        const createdRecord = { ...record, [idField]: generatedId };
        transaction.set(recordRef, createdRecord);
        return { id: generatedId, record: createdRecord };
    });
};

const deleteRecordAndReleaseId = async ({ collection, prefix, idField, id }) => {
    const collectionRef = db.collection(collection);
    const recordRef = collectionRef.doc(id);
    const counterRef = db.collection(COUNTER_COLLECTION).doc(prefix);

    return db.runTransaction(async (transaction) => {
        const [counterSnapshot, recordSnapshot] = await Promise.all([
            transaction.get(counterRef),
            transaction.get(recordRef),
        ]);
        if (!recordSnapshot.exists) return null;

        const counterData = counterSnapshot.exists ? counterSnapshot.data() : {};
        let nextNumber = Number(counterData.nextNumber || counterData.value || 1);
        let available = Array.isArray(counterData.available) ? [...counterData.available] : [];

        if (!counterData.initialized) {
            const existing = await transaction.get(collectionRef);
            const used = findUsedNumbers(existing, prefix, id);
            const maxUsed = used.size ? Math.max(...used) : 0;
            available = [];
            for (let number = 1; number <= maxUsed; number += 1) {
                if (!used.has(number)) available.push(number);
            }
            nextNumber = maxUsed + 1;
        } else {
            const match = String(id).match(idPattern(prefix));
            if (match) available.push(Number(match[1]));
        }

        available = normalizeAvailable(available);
        transaction.set(counterRef, {
            initialized: true,
            nextNumber,
            available,
            revision: Number(counterData.revision || 0) + 1,
        });
        transaction.delete(recordRef);
        return { ...recordSnapshot.data(), id: recordSnapshot.id, [idField]: recordSnapshot.id };
    });
};



// Create a batch in one Firestore transaction. The complete batch either commits
// together or does not commit; the same per-prefix counter is shared with single POSTs.
const createManyRecordsWithGeneratedIds = async ({ collection, prefix, idField, records }) => {
    if (!Array.isArray(records) || records.length === 0) {
        throw new Error('records must be a non-empty array');
    }
    if (records.length > 450) {
        throw new Error('A maximum of 450 records can be uploaded per request');
    }

    return db.runTransaction(async (transaction) => {
        const collectionRef = db.collection(collection);
        const counterRef = db.collection(COUNTER_COLLECTION).doc(prefix);
        const counterSnapshot = await transaction.get(counterRef);
        const counterData = counterSnapshot.exists ? counterSnapshot.data() : {};
        // Reading the collection also makes legacy IDs visible during migration.
        const existingSnapshot = await transaction.get(collectionRef);
        const used = findUsedNumbers(existingSnapshot, prefix);
        let nextNumber = counterData.initialized
            ? Number(counterData.nextNumber || counterData.value || 1)
            : (used.size ? Math.max(...used) + 1 : 1);
        let available = counterData.initialized
            ? normalizeAvailable(counterData.available)
            : [];

        const allocations = [];
        for (const record of records) {
            let candidate;
            while (available.length && candidate === undefined) {
                const possible = available.shift();
                if (!used.has(possible)) candidate = possible;
            }
            while (candidate === undefined && used.has(nextNumber)) nextNumber += 1;
            if (candidate === undefined) candidate = nextNumber++;
            used.add(candidate);
            const generatedId = `${prefix}${String(candidate).padStart(3, '0')}`;
            allocations.push({
                ref: collectionRef.doc(generatedId),
                id: generatedId,
                data: { ...record, [idField]: generatedId },
            });
        }

        // All reads are complete before any transaction writes.
        for (const allocation of allocations) {
            transaction.set(allocation.ref, allocation.data);
        }
        transaction.set(counterRef, {
            initialized: true,
            nextNumber,
            available,
            revision: Number(counterData.revision || 0) + 1,
        });
        return allocations.map(({ id, data }) => ({ id, record: data }));
    });
};

module.exports = { createRecordWithGeneratedId, createManyRecordsWithGeneratedIds, deleteRecordAndReleaseId };
