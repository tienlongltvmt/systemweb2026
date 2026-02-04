/**
 * Xác định request id để chuyển đến detail khi click (từ danh sách children và user đang login).
 *
 * Quy tắc:
 * 1. children rỗng → detail request cha (id)
 * 2. Nhiều hơn 1 công việc có user_id.id == idUserLogin:
 *    - 2.1 Có need_receive/doing/started → ưu tiên need_receive → doing → started → phần tử đầu
 *    - 2.2 Không có need_receive/doing/started → detail công việc cuối cùng (trong số các công việc của user)
 * 3. Đúng 1 công việc có user_id.id == idUserLogin → detail công việc đó
 * 4. Không có công việc nào của user → detail request cha (id)
 *
 * @param {Array} children - Mảng các request con (có user_id, state)
 * @param {number} id - Id request cha (dùng khi redirect về detail cha)
 * @param {number} idUserLogin - Id user đang đăng nhập
 * @returns {number} - Id request để mở detail (dùng với PATH_ROUTE.detailRequestNew hoặc /request/detail)
 */
export function getDetailRequestIdFromChildren(children, id, idUserLogin) {
    if (!Array.isArray(children) || children.length === 0) {
        return id;
    }

    const mine = children.filter((c) => c?.user_id?.id === idUserLogin);

    if (mine.length === 0) return id;
    if (mine.length === 1) return mine[0].id;

    const prioritized = mine.filter(
        (c) =>
            c?.state?.code === 'need_receive' ||
            c?.state?.code === 'doing' ||
            c?.state?.code === 'started'
    );
    if (prioritized.length >= 1) {
        // Ưu tiên: need_receive → doing → started → phần tử đầu tiên
        const needReceive = prioritized.find((c) => c?.state?.code === 'need_receive');
        if (needReceive) return needReceive.id;
        const doing = prioritized.find((c) => c?.state?.code === 'doing');
        if (doing) return doing.id;
        const started = prioritized.find((c) => c?.state?.code === 'started');
        if (started) return started.id;
        return prioritized[0].id;
    }
    return mine[mine.length - 1].id;
}

export default getDetailRequestIdFromChildren;
