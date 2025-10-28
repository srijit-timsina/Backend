export class ApiError extends Error{//Error is in-build class of JavaScript
    constructor(
        statusCode,
        message="Something Went Wrong",
        errors=[],
        stack= ""
    ){
        super(message);
        this.statusCode = statusCode;
        this.data=null;
        this.message= message;
        this.success= false;
        this.errors = errors

        if (stack){//This part handles where the error happened: // it is also not neccessary to write
            this.stack = stack
        }else{
            Error.captureStackTrace(this,this.constructor)
        }
    }
}