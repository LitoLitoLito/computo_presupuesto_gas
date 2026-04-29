import openpyxl
from openpyxl.styles import Alignment, Font, Border, Side
from openpyxl.utils import get_column_letter

# Crear libro y hoja
wb = openpyxl.Workbook()
ws = wb.active
ws.title = "Computo y Presupuesto"

# Estilos
centrado = Alignment(horizontal='center', vertical='center')
borde_fino = Border(left=Side(style='thin'), right=Side(style='thin'),
                    top=Side(style='thin'), bottom=Side(style='thin'))
negrita = Font(bold=True)

# Encabezados principales
headers = ["", "Rubro", "Detalle", "Unidad", "Cantidad", "Precio Unitario", "Precio total", "Precio Rubro"]
for col, header in enumerate(headers, 1):
    cell = ws.cell(row=1, column=col, value=header)
    cell.font = negrita
    cell.alignment = centrado
    cell.border = borde_fino

# Datos del presupuesto (simulando la estructura)
data = [
    # Rubro 1
    ["1", "Cañería", "Ø 1/2", "m", 6.4, 35974.00, "=E2*F2", "=SUM(G2:G5)"],
    [None, None, "Ø 3/4", "m", 6.4, 75132.00, "=E3*F3", None],
    [None, None, "Ø 1", "m", 6.4, 111503.00, "=E4*F4", None],
    [None, None, "Ø 1 1/4", "m", 6.4, 139888.00, "=E5*F5", None],
    # Rubro 2
    ["2", "accesorios", "cupla Ø 1/2", "u", 3, 2403.00, "=E7*F7", "=SUM(G7:G19)"],
    [None, None, "cupla Ø 3/4", "u", 3, 2685.00, "=E8*F8", None],
    [None, None, "R 1 Ø a 1 1/4", "u", 1, 4322.00, "=E9*F9", None],
    [None, None, "R 1 Ø a 3/4", "u", 1, 2376.00, "=E10*F10", None],
    [None, None, "tee Ø 1/2", "m", 1, 2975.00, "=E11*F11", None],
    [None, None, "tee Ø 1 1/4 x1", "m", 1, 10378.00, "=E12*F12", None],
    [None, None, "tee Ø 1 x 3/4", "m", 2, 25764.00, "=E13*F13", None],
    [None, None, "codo Ø 1/2", "u", 7, 2126.00, "=E14*F14", None],
    [None, None, "codo Ø 3/4", "u", 2, 2779.00, "=E15*F15", None],
    [None, None, "codo Ø 3/4 x 1/2", "u", 2, 3730.00, "=E16*F16", None],
    [None, None, "codo Ø 1 1/4", "u", 3, 7417.00, "=E17*F17", None],
    [None, None, "codo Ø 1 1/4 a 3/4", "u", 1, 4054.00, "=E18*F18", None],
    # Rubro 3
    ["3", "llave de paso", "Ø 1/2", "u", 3, 25900.00, "=E21*F21", "=SUM(G21:G25)"],
    [None, None, "Ø 3/4", "u", 2, 34735.00, "=E22*F22", None],
    [None, None, "sellador", "u", 3, 7877.00, "=E23*F23", None],
    [None, None, "pintura epoxi 1 L", "L", 1, 49655.00, "=E24*F24", None],
    [None, None, "pincel", "u", 1, 3000.00, "=E25*F25", None],
    # Rubro 4
    ["4", "varios", "estopa", "u", 1, 59.97, "=E27*F27", "=SUM(G27:G29)"],
    [None, None, "alcohol", "L", 1, 2600.00, "=E28*F28", None],
    [None, None, "rejilla", "u", 5, 7220.00, "=E29*F29", None],
    # Rubro 5
    ["5", "ventilacion", "conducto", "m", 2, 6695.00, "=E31*F31", "=SUM(G31:G32)"],
    [None, None, "sombrerete", "u", 1, 13030.00, "=E32*F32", None],
    # Rubro 6
    ["6", "complementos", "gabinete", "u", 1, 70000.00, "=E34*F34", "=SUM(G34:G36)"],
    [None, None, "regulador", "u", 1, 103000.00, "=E35*F35", None],
    [None, None, "flexible pilar de conexión 1/4", "u", 1, 52000.00, "=E36*F36", None],
    # Rubro 7
    ["7", "mano de obra", "cañería", "h", 24, 11404.90, "=E38*F38", "=SUM(G38:G41)"],
    [None, None, "ventilacion", "h", 8, 11404.90, "=E39*F39", None],
    [None, None, "gabinete", "h", 4, 11404.90, "=E40*F40", None],
    [None, None, "artefactos", "h", 12, 11404.90, "=E41*F41", None],
]

# Llenar datos
for row_idx, row_data in enumerate(data, start=2):
    for col_idx, value in enumerate(row_data, 1):
        cell = ws.cell(row=row_idx, column=col_idx, value=value)
        cell.border = borde_fino
        if col_idx in [5, 6, 7, 8]:  # Cantidad, Precio Unitario, Precio total, Precio Rubro
            cell.number_format = '#,##0.00'
        if col_idx == 8 and value is None:
            cell.value = None

# Totales generales
last_row = ws.max_row + 2
ws.cell(row=last_row, column=7, value="COSTO DIRECTO").font = negrita
ws.merge_cells(start_row=last_row, start_column=1, end_row=last_row, end_column=6)
ws.cell(row=last_row, column=1, value="COSTO DIRECTO").font = negrita
ws.cell(row=last_row, column=8, value=f"=SUM(H2:H{last_row-2})").number_format = '#,##0.00'

# DIRECCION TECNICA 4%
ws.cell(row=last_row+1, column=7, value="DIRECCION TECNICA 4%").font = negrita
ws.merge_cells(start_row=last_row+1, start_column=1, end_row=last_row+1, end_column=6)
ws.cell(row=last_row+1, column=1, value="DIRECCION TECNICA 4%").font = negrita
ws.cell(row=last_row+1, column=8, value=f"=H{last_row}*0.04").number_format = '#,##0.00'

# PROYECTO 4%
ws.cell(row=last_row+2, column=7, value="PROYECTO 4%").font = negrita
ws.merge_cells(start_row=last_row+2, start_column=1, end_row=last_row+2, end_column=6)
ws.cell(row=last_row+2, column=1, value="PROYECTO 4%").font = negrita
ws.cell(row=last_row+2, column=8, value=f"=H{last_row}*0.04").number_format = '#,##0.00'

# SUBTOTAL A
ws.cell(row=last_row+3, column=7, value="SUBTOTAL A").font = negrita
ws.merge_cells(start_row=last_row+3, start_column=1, end_row=last_row+3, end_column=6)
ws.cell(row=last_row+3, column=1, value="SUBTOTAL A").font = negrita
ws.cell(row=last_row+3, column=8, value=f"=H{last_row}+H{last_row+1}+H{last_row+2}").number_format = '#,##0.00'

# GASTO GENERAL 10%
ws.cell(row=last_row+4, column=7, value="GASTO GENERAL 10%").font = negrita
ws.merge_cells(start_row=last_row+4, start_column=1, end_row=last_row+4, end_column=6)
ws.cell(row=last_row+4, column=1, value="GASTO GENERAL 10%").font = negrita
ws.cell(row=last_row+4, column=8, value=f"=H{last_row+3}*0.10").number_format = '#,##0.00'

# BENEFICIOS 10%
ws.cell(row=last_row+5, column=7, value="BENEFICIOS 10%").font = negrita
ws.merge_cells(start_row=last_row+5, start_column=1, end_row=last_row+5, end_column=6)
ws.cell(row=last_row+5, column=1, value="BENEFICIOS 10%").font = negrita
ws.cell(row=last_row+5, column=8, value=f"=H{last_row+3}*0.10").number_format = '#,##0.00'

# SUBTOTAL B
ws.cell(row=last_row+6, column=7, value="SUBTOTAL B").font = negrita
ws.merge_cells(start_row=last_row+6, start_column=1, end_row=last_row+6, end_column=6)
ws.cell(row=last_row+6, column=1, value="SUBTOTAL B").font = negrita
ws.cell(row=last_row+6, column=8, value=f"=H{last_row+3}+H{last_row+4}+H{last_row+5}").number_format = '#,##0.00'

# IVA 21%
ws.cell(row=last_row+7, column=7, value="IVA 21%").font = negrita
ws.merge_cells(start_row=last_row+7, start_column=1, end_row=last_row+7, end_column=6)
ws.cell(row=last_row+7, column=1, value="IVA 21%").font = negrita
ws.cell(row=last_row+7, column=8, value=f"=H{last_row+6}*0.21").number_format = '#,##0.00'

# TOTAL PRECIO DE OBRA
ws.cell(row=last_row+8, column=7, value="TOTAL PRECIO DE OBRA").font = negrita
ws.merge_cells(start_row=last_row+8, start_column=1, end_row=last_row+8, end_column=6)
ws.cell(row=last_row+8, column=1, value="TOTAL PRECIO DE OBRA").font = negrita
ws.cell(row=last_row+8, column=8, value=f"=H{last_row+6}+H{last_row+7}").number_format = '#,##0.00'

# Ajustar ancho de columnas
for col in range(1, 9):
    ws.column_dimensions[get_column_letter(col)].width = 18

# Guardar archivo
wb.save("Computo_y_Presupuesto.xlsx")
print("Archivo Excel generado correctamente: Computo_y_Presupuesto.xlsx")