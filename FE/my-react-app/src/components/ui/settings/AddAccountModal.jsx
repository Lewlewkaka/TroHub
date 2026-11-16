import Modal from "../Modal";

export default function AddAccountModal({
  isOpen,
  onClose,
  form,
  setForm,
  onSubmit,
}) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Thêm Tài khoản Phân quyền Mới"
      maxWidth="max-w-md"
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-gray-600 dark:text-gray-400 hover:bg-gray-100 rounded-md"
          >
            Hủy
          </button>
          <button
            type="button"
            onClick={onSubmit}
            className="px-4 py-2 text-xs font-semibold text-white bg-neutral-900 hover:bg-neutral-800 rounded-md dark:border dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100 dark:hover:bg-neutral-700"
          >
            Tạo tài khoản
          </button>
        </>
      }
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
            Họ tên
          </label>
          <input
            type="text"
            required
            placeholder="VD: Nguyễn Văn Bảo Vệ"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full rounded-md border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800 px-3 py-2 text-xs outline-none focus:border-[#61afef]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
            Email đăng nhập
          </label>
          <input
            type="email"
            required
            placeholder="VD: baove@trohub.vn"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="w-full rounded-md border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800 px-3 py-2 text-xs outline-none focus:border-[#61afef]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
            Vai trò
          </label>
          <select
            value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value })}
            className="w-full rounded-md border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800 px-3 py-2 text-xs outline-none focus:border-[#61afef]"
          >
            <option value="manager">Quản lý khu vực</option>
            <option value="guard">Bảo vệ / Nhân viên trực</option>
            <option value="admin">Admin phụ</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
            Chi nhánh phụ trách
          </label>
          <select
            value={form.branch}
            onChange={(e) => setForm({ ...form, branch: e.target.value })}
            className="w-full rounded-md border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800 px-3 py-2 text-xs outline-none focus:border-[#61afef]"
          >
            <option value="Nhà trọ Ninh Kiều 1">Nhà trọ Ninh Kiều 1</option>
            <option value="Nhà trọ Ninh Kiều 2">Nhà trọ Ninh Kiều 2</option>
            <option value="Nhà trọ Nam Long">Nhà trọ Nam Long</option>
            <option value="Tất cả chi nhánh">Tất cả chi nhánh</option>
          </select>
        </div>
      </form>
    </Modal>
  );
}
