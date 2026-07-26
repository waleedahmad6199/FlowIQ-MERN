/**
 * -------------------------------------------------------
 * File: project-access.ts
 *
 * Purpose:
 * Business-logic evaluations for determining modification limits.
 *
 * Responsibilities:
 * - Checks if a project is marked as restricted (i.e., read-only for non-creators)
 * - Returns composite metadata about a user's role against the project
 * -------------------------------------------------------
 */
import mongoose from 'mongoose';
import ProjectModel from '../schemas/project.schema';

/**
 * Investigates whether a user has structural authority over a project.
 * Throws a 404 error if the project cannot be located.
 */
export async function checkProjectRestricted(
    projectId: string | mongoose.Types.ObjectId,
    userId: mongoose.Types.ObjectId,
): Promise<{ restricted: boolean; isCreator: boolean; project: any }> {
    const project = await ProjectModel.findById(projectId).exec();
    if (!project) {
        throw Object.assign(new Error('Project not found'), { statusCode: 404 });
    }

    const isCreator = project.createdBy?.toString?.() === userId.toString();
    const restricted = !!project.restricted;

    return { restricted, isCreator, project };
}
