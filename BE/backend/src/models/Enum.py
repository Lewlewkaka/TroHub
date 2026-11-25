import enum

class RoomStatus(str, enum.Enum):
    EMPTY = "EMPTY"
    RENTED = "RENTED"
    MAINTENANCE = "MAINTENANCE"
    FROZEN = "FROZEN"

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