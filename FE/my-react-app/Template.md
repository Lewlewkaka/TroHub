import React, { useState, useEffect } from "react";
import api from "../utils/api"; // Nhớ import

export default function TenTrangMoi() {
const [data, setData] = useState([]);
const [loading, setLoading] = useState(true);
const [error, setError] = useState(null);

// 1. LOAD DATA KHI MỞ TRANG
useEffect(() => {
const loadData = async () => {
setLoading(true);
try {
const res = await api.get("/api/duong-dan");
setData(res); // Gán data
} catch (err) {
setError(err.message);
} finally {
setLoading(false);
}
};
loadData();
}, []);

// 2. HÀM XỬ LÝ NÚT BẤM (Ví dụ: Xoá)
const handleAction = async (id) => {
try {
await api.delete(`/api/duong-dan/${id}`);
alert("Thành công");
// Load lại data (tùy chọn)
} catch (err) {
alert(err.message);
}
};

// 3. RENDER
if (loading) return <p>Đang tải...</p>;
if (error) return <p className="text-red-500">Lỗi: {error}</p>;

return (

<div>
{/_ Map data ra UI _/}
{data.map((item) => (
<div key={item.id}>
{item.name}
<button onClick={() => handleAction(item.id)}>Xoá</button>
</div>
))}
</div>
);
}
