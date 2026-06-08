export interface IDocument {
    id: string;
    createdAt: Date;
    updatedAt: Date;
    deletedAt?: Date;
}

export interface IResponse<D = null> {
    data?: D;
    success: boolean;
    message: string;
}
