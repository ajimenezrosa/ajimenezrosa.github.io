import unittest
from tickets import RepositorioMemoria, ServicioTickets

class ServicioTicketsTests(unittest.TestCase):
    def setUp(self):
        self.repo = RepositorioMemoria()
        self.servicio = ServicioTickets(self.repo)

    def test_creacion(self):
        t = self.servicio.crear("  Equipo de laboratorio  ")
        self.assertEqual(t.titulo, "Equipo de laboratorio")
        self.assertEqual(t.estado, "Abierto")
        self.assertEqual(t.id, 1)

    def test_titulo_vacio(self):
        with self.assertRaises(ValueError):
            self.servicio.crear("  ")
        self.assertEqual(self.repo.listar(), [])

    def test_cierre_invalido(self):
        t = self.servicio.crear("Prueba")
        with self.assertRaises(ValueError):
            self.servicio.cerrar(t.id)

    def test_flujo_valido(self):
        t = self.servicio.crear("Prueba")
        self.servicio.avanzar(t.id)
        self.assertEqual(self.servicio.cerrar(t.id).estado, "Cerrado")

if __name__ == "__main__":
    unittest.main()
