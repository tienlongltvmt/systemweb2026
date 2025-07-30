export const checkShowTitlePopup = (type) => {
    switch (type) {
        case 'public_news':
            return 'Công khai bài đăng';
        case 'delete_news':
            return 'Xóa bài đăng';
        case 'undisclosed_news':
            return 'Bỏ công khai bài đăng';
        default:
            return '';
    }
};
export const checkShowContentPopup = (type) => {
    switch (type) {
        case 'public_news':
            return 'Bạn đang thực hiện công khai bài đăng. Vui lòng xác nhận thao tác';
        case 'delete_news':
            return 'Bạn đang thực hiện xóa bài đăng. Thận trong!';
        case 'undisclosed_news':
            return 'Bạn đang thực hiện bỏ công khai bài đăng. Vui lòng xác nhận thao tác';
        default:
            return '';
    }
};
export const checkShowMethod = (type) => {
    switch (type) {
        case 'public_news':
            return 'action_public_insider_news';
        case 'delete_news':
            return 'delete_insider_news';
        case 'undisclosed_news':
            return 'action_undisclosed_insider_news';
        default:
            return '';
    }
};

export const handleMessage = (type) => {
    switch (type) {
        case 'public_news':
            return 'Cập nhật dữ liệu';
        case 'delete_news':
            return 'Xóa bài đăng';
        case 'undisclosed_news':
            return 'Cập nhật dữ liệu';
        default:
            return '';
    }
};
