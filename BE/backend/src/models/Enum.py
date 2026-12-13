import enum

class RoomStatus(str, enum.Enum):
    EMPTY = "EMPTY"
    RENTED = "RENTED"
    MAINTENANCE = "MAINTENANCE"
    FROZEN = "FROZEN"
    # Trạng thái tạm đóng do gói dịch vụ của chủ trọ hết hạn.
    # Khi gia hạn, chỉ cần bỏ hậu tố _FROZEN để trở về trạng thái gốc.
    EMPTY_FROZEN = "EMPTY_FROZEN"
    RENTED_FROZEN = "RENTED_FROZEN"
    MAINTENANCE_FROZEN = "MAINTENANCE_FROZEN"

class InvoiceStatus(str, enum.Enum):
    UNPAID = "UNPAID"
    PARTIAL = "PARTIAL"
    PAID = "PAID"

class TicketStatus(str, enum.Enum):
    OPEN = "OPEN"
    IN_PROGRESS = "IN_PROGRESS"
    RESOLVED = "RESOLVED"
    CLOSED = "CLOSED"

class ReplyAuthorRole(str, enum.Enum):
    ADMIN = "ADMIN"
    LANDLORD = "LANDLORD"
    TENANT = "TENANT"