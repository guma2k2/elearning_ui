import type { Messages } from "@/i18n/en";

export const vi: Messages = {
  site: {
    title: "E-Learning - Học trực tuyến",
    description:
      "Các khóa học trực tuyến có video và bài kiểm tra, do giảng viên giàu kinh nghiệm giảng dạy.",
  },
  common: {
    tryAgain: "Thử lại",
    backToHome: "Về trang chủ",
    viewAll: "Xem tất cả",
    findCourse: "Tìm khóa học",
    signIn: "Đăng nhập",
    originalPrice: "Giá gốc",
    free: "Miễn phí",
    closeMessage: "Đóng thông báo",
    messages: "Thông báo",
  },
  language: {
    label: "Ngôn ngữ",
    saveFailed: "Không thể đổi ngôn ngữ. Vui lòng thử lại.",
  },
  header: {
    menu: "Menu",
    categories: "Danh mục",
    categoriesFailed: "Không thể tải danh mục.",
    noCategories: "Chưa có danh mục nào.",
    searchPlaceholder: "Tìm khóa học...",
    searchLabel: "Tìm khóa học",
    searchButton: "Tìm",
    account: "Tài khoản",
    accountOf: (name) => `Tài khoản của ${name}`,
    getStarted: "Đăng ký",
    profile: "Hồ sơ",
    myLearning: "Khóa học của tôi",
    purchaseHistory: "Lịch sử mua hàng",
    admin: "Quản trị",
    signOut: "Đăng xuất",
    signedOut: "Đã đăng xuất.",
  },
  cart: {
    title: "Giỏ hàng",
    titleWithCount: (count) => `Giỏ hàng, ${count} khóa học`,
    totalBeforeCoupon: "Tổng trước coupon",
    goToCart: "Đến giỏ hàng",
    empty: "Giỏ hàng đang trống.",
  },
  footer: {
    label: "Chân trang",
    home: "Trang chủ",
    browseCourses: "Xem các khóa học",
    signUp: "Đăng ký",
  },
  errorPages: {
    failedTitle: "Đã xảy ra lỗi",
    failedText: "Đã xảy ra lỗi không mong muốn khi tải trang này.",
    notFoundTitle: "Không tìm thấy trang",
    notFoundText: "Trang bạn tìm không tồn tại hoặc đã được chuyển đi.",
    forbiddenTitle: "Không có quyền truy cập",
    forbiddenText: "Bạn không có quyền xem trang này.",
  },
  apiErrors: {
    unauthenticated: "Vui lòng đăng nhập để tiếp tục.",
    invalid_token: "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.",
    unauthorized: "Bạn không có quyền thực hiện thao tác này.",
    auth_error: "Email hoặc mật khẩu không đúng.",
    user_email_duplicated: "Email này đã được sử dụng.",
    account_not_verified: "Tài khoản này chưa được xác minh.",
    account_already_verified: "Tài khoản này đã được xác minh.",
    account_disabled: "Tài khoản của bạn đã bị vô hiệu hóa.",
    student_not_found: "Không có tài khoản học viên nào dùng email này.",
    invalid_code: "Mã không đúng hoặc đã hết hạn.",
    staff_password_login_required:
      "Quản trị viên và giảng viên phải đăng nhập bằng mật khẩu.",
    course_not_found: "Khóa học này không còn nữa.",
    course_already_enrolled: "Bạn đã sở hữu khóa học này.",
    course_not_enrolled: "Bạn chưa tham gia khóa học này.",
    lecture_has_no_video: "Bài học này không có video.",
    quiz_not_gradable: "Bài kiểm tra này chưa có câu hỏi nào để chấm điểm.",
    question_lecture_not_found: "Câu hỏi này không còn nữa.",
    review_already_exists: "Bạn đã đánh giá khóa học này.",
    coupon_not_found: "Coupon này không tồn tại.",
    coupon_expired: "Coupon này hiện không có hiệu lực.",
    coupon_used_up: "Coupon này đã hết lượt sử dụng.",
    coupon_already_used: "Bạn đã sử dụng coupon này.",
    order_expired:
      "Đơn hàng này không được thanh toán kịp thời. Vui lòng đặt lại.",
    payment_already_processed:
      "Đơn hàng này đã được xử lý. Hãy xem lịch sử mua hàng trước khi đặt lại.",
    question_already_answered: "Không thể xóa câu hỏi đã có câu trả lời.",
    invalid_course_status:
      "Trạng thái của khóa học này vừa thay đổi. Hãy kiểm tra trước khi tiếp tục.",
    course_under_review:
      "Khóa học này đang được xét duyệt nên không thể chỉnh sửa.",
    course_content_changed:
      "Khóa học này đã được chỉnh sửa sau khi bạn mở. Hãy xem phiên bản mới trước khi quyết định.",
    invalid_order_status:
      "Không thể hủy đơn hàng này nữa. Trạng thái đã thay đổi hoặc đơn hàng đã được thanh toán.",
    video_not_found:
      "Video đã tải lên không còn nữa. Hãy lưu lại để tải lên lần nữa.",
    video_not_uploaded:
      "Video chưa được lưu xong. Hãy lưu lại sau giây lát.",
    media_type_not_allowed: "Loại tệp này không được phép.",
    max_upload_size_exceeded: "Tệp này quá lớn.",
    promotion_conflict:
      "Khóa học này đã có trong khuyến mãi này hoặc trong một khuyến mãi trùng thời gian.",
  },
};
