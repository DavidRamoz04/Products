# Clean Architecture Structure

Esta estructura sigue los principios de Clean Architecture de Robert C. Martin.

## Capas de la Arquitectura

### 🏛️ Domain Layer (`domain/`)
La capa más interna, contiene la lógica de negocio pura.

- **`entities/`** - Entidades de dominio (objetos de negocio)
- **`repositories/`** - Interfaces de repositorios (contratos)
- **`use-cases/`** - Casos de uso (lógica de aplicación)

### 🔧 Infrastructure Layer (`infrastructure/`)
Implementaciones concretas y detalles técnicos.

- **`data-sources/`** - Fuentes de datos (APIs, bases de datos)
- **`repositories/`** - Implementaciones de repositorios

### 🎨 Presentation Layer (`presentation/`)
Interfaz de usuario y controladores.

- **`components/`** - Componentes reutilizables
- **`pages/`** - Páginas/vistas principales
- **`services/`** - Servicios de presentación

### 🔄 Shared (`shared/`)
Código compartido entre capas.

- **`constants/`** - Constantes globales
- **`models/`** - Modelos/DTOs compartidos
- **`utils/`** - Utilidades generales
- **`guards/`** - Guards de Angular
- **`interceptors/`** - Interceptors HTTP

## Reglas de Dependencia

1. **Domain** no depende de nada
2. **Infrastructure** depende de Domain
3. **Presentation** depende de Domain
4. **Shared** puede ser usado por todas las capas
