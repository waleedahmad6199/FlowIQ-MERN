/**
 * -------------------------------------------------------
 * File: base.repo.ts
 *
 * Purpose:
 * Generic data access abstraction for Mongoose models.
 *
 * Responsibilities:
 * - Provide unified implementations for common CRUD operations
 * - Abstract away Mongoose-specific query execution
 * - Serve as the parent class for specific domain repositories
 * -------------------------------------------------------
 */
import mongoose, { FilterQuery } from 'mongoose';

export class BaseRepository<T> {
    constructor(protected readonly model: any) {}

    /**
     * Retrieves all documents matching an optional filter.
     */
    async findAll(filter?: FilterQuery<any>, options?: { sort?: any }): Promise<T[]> {
        let query = filter ? this.model.find(filter) : this.model.find();
        if (options?.sort) query = query.sort(options.sort);
        return query.exec() as Promise<T[]>;
    }

    /**
     * Resolves a single document by its primary MongoDB ObjectID.
     */
    async findById(id: string): Promise<T | null> {
        const item = await this.model.findById(id).exec();
        return item || null;
    }

    /**
     * Instantiates and persists a new document.
     */
    async create(data: Partial<T>): Promise<T> {
        const newItem = new this.model(data);
        return newItem.save().catch((err: unknown) => {
            console.error(`Failed to save ${this.model.modelName}:`, (err as Error).message);
            throw err;
        });
    }

    /**
     * Patches an existing document and returns the mutated instance.
     */
    async update(id: string, data: Partial<T>): Promise<T | null> {
        const updated = await this.model.findByIdAndUpdate(id, data, {
            new: true,
            runValidators: true
        }).exec();
        return updated || null;
    }

    /**
     * Hard-deletes a document by ID.
     */
    async delete(id: string): Promise<boolean> {
        try {
            const result = await this.model.findByIdAndDelete(id).exec();
            return !!result;
        } catch (err: unknown) {
            console.error(`Failed to delete ${this.model.modelName}:`, (err as Error).message);
            throw err;
        }
    }

    /**
     * Counts documents matching an optional filter.
     */
    async count(filter?: FilterQuery<any>): Promise<number> {
        const query = filter ? this.model.countDocuments(filter) : this.model.countDocuments();
        return query.exec() as Promise<number>;
    }

    /**
     * Validates the existence of a document by ID.
     */
    async exists(id: string): Promise<boolean> {
        return this.findById(id).then((item) => !!item);
    }
}

export default BaseRepository;
