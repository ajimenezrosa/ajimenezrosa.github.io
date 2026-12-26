"""Laboratorio UCSD 2027; datos ficticios, sin almacenamiento persistente."""
from dataclasses import dataclass

@dataclass
class Ticket:
    id: int
    titulo: str
    prioridad: str
    estado: str = "Abierto"

def validar_titulo(titulo: str) -> str:
    limpio = titulo.strip()
    if not 1 <= len(limpio) <= 100:
        raise ValueError("Título debe tener entre 1 y 100 caracteres")
    return limpio

class RepositorioMemoria:
    def __init__(self):
        self._tickets = {}
        self._siguiente = 1

    def guardar(self, titulo, prioridad):
        ticket = Ticket(self._siguiente, titulo, prioridad)
        self._tickets[ticket.id] = ticket
        self._siguiente += 1
        return ticket

    def buscar(self, identificador):
        return self._tickets[identificador]

    def listar(self):
        return list(self._tickets.values())

class ServicioTickets:
    def __init__(self, repo):
        self.repo = repo

    def crear(self, titulo, prioridad="Normal"):
        titulo = validar_titulo(titulo)
        if prioridad not in {"Normal", "Urgente"}:
            raise ValueError("Prioridad inválida")
        return self.repo.guardar(titulo, prioridad)

    def avanzar(self, identificador):
        ticket = self.repo.buscar(identificador)
        if ticket.estado != "Abierto":
            raise ValueError("Solo un ticket Abierto puede avanzar")
        ticket.estado = "En proceso"
        return ticket

    def cerrar(self, identificador):
        ticket = self.repo.buscar(identificador)
        if ticket.estado != "En proceso":
            raise ValueError("Solo un ticket En proceso puede cerrarse")
        ticket.estado = "Cerrado"
        return ticket

if __name__ == "__main__":
    servicio = ServicioTickets(RepositorioMemoria())
    ticket = servicio.crear("Solicitud de práctica")
    print(ticket)
    servicio.avanzar(ticket.id)
    print(servicio.cerrar(ticket.id))
