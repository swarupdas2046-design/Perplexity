class ApiResponse {
    constructor(message = 'Success', data = null) {
        this.success = true;
        this.data = data;
        this.message = message;
    }
}

// export { ApiResponse };
export default ApiResponse;
