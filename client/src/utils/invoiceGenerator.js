import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const GOLD = [180, 142, 73];
const DARK = [26, 26, 46];
const GRAY = [100, 100, 100];
const LIGHT_GRAY = [200, 200, 200];
const WHITE = [255, 255, 255];
const GREEN = [39, 174, 96];
const Rs = 'Rs.';

function numberToWords(num) {
    const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
        'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
    const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
    if (num === 0) return 'Zero';
    const convert = (n) => {
        if (n < 20) return ones[n];
        if (n < 100) return tens[Math.floor(n / 10)] + (n % 10 ? ' ' + ones[n % 10] : '');
        if (n < 1000) return ones[Math.floor(n / 100)] + ' Hundred' + (n % 100 ? ' ' + convert(n % 100) : '');
        if (n < 100000) return convert(Math.floor(n / 1000)) + ' Thousand' + (n % 1000 ? ' ' + convert(n % 1000) : '');
        if (n < 10000000) return convert(Math.floor(n / 100000)) + ' Lakh' + (n % 100000 ? ' ' + convert(n % 100000) : '');
        return convert(Math.floor(n / 10000000)) + ' Crore' + (n % 10000000 ? ' ' + convert(n % 10000000) : '');
    };
    const intPart = Math.floor(num);
    const decPart = Math.round((num - intPart) * 100);
    let result = convert(intPart) + ' Rupees';
    if (decPart > 0) result += ' and ' + convert(decPart) + ' Paise';
    result += ' Only';
    return result;
}

function fmt(n) {
    return n != null ? Number(n).toLocaleString('en-IN') : '0';
}

export function generatePDFInvoice(order) {
    try {
        const doc = new jsPDF('p', 'mm', 'a4');
        const pageWidth = doc.internal.pageSize.getWidth();
        const margin = 15;
        const contentWidth = pageWidth - margin * 2;
        let y = margin;

        const user = order.user || {};
        const addr = order.shippingAddress || {};
        const invoiceNo = 'INV-' + order._id.slice(-8).toUpperCase();
        const orderId = '#' + order._id.slice(-8).toUpperCase();
        const orderDate = new Date(order.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric' });
        const invoiceDate = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric' });

        // ===================== HEADER =====================
        doc.setFillColor(...DARK);
        doc.rect(0, 0, pageWidth, 32, 'F');

        doc.setTextColor(...WHITE);
        doc.setFontSize(22);
        doc.setFont('helvetica', 'bold');
        doc.text('Scentify', margin + 2, 16);

        doc.setFontSize(9);
        doc.setTextColor(...GOLD);
        doc.text('PREMIUM FRAGRANCES', margin + 2, 24);

        doc.setFontSize(11);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(...GOLD);
        doc.text('Tax Invoice / Bill of Supply', pageWidth - margin, 12, { align: 'right' });
        doc.setFontSize(8);
        doc.setTextColor(180, 180, 180);
        doc.text('(Original for Recipient)', pageWidth - margin, 18, { align: 'right' });
        doc.setFontSize(7);
        doc.text('www.scentify.com | support@scentify.com | +91 98765 43210', pageWidth - margin, 26, { align: 'right' });

        y = 38;

        // ===================== SELLER & BUYER =====================
        doc.setDrawColor(...LIGHT_GRAY);
        doc.setLineWidth(0.3);
        doc.line(margin, y, pageWidth - margin, y);
        y += 6;

        // Left: Seller
        doc.setTextColor(...DARK);
        doc.setFontSize(8);
        doc.setFont('helvetica', 'bold');
        doc.text('Sold By:', margin, y);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(...GRAY);
        doc.text('Scentify Pvt. Ltd.', margin, y + 5);
        doc.text('123 Perfume Street, Bandra West', margin, y + 10);
        doc.text('Mumbai, Maharashtra - 400050, IN', margin, y + 15);
        doc.setFontSize(7);
        doc.text('GSTIN: 27SCENTIFY1Z5', margin, y + 22);
        doc.text('PAN: AROMP1234A', margin, y + 27);

        // Right: Buyer
        const rightX = pageWidth - margin;
        doc.setFontSize(8);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(...DARK);
        doc.text('Billing & Shipping Address:', rightX, y, { align: 'right' });
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(...GRAY);
        doc.text(user.name || 'Customer', rightX, y + 5, { align: 'right' });
        doc.text(user.email || '', rightX, y + 10, { align: 'right' });
        doc.text(user.phone || '+91 XXXXX XXXXX', rightX, y + 15, { align: 'right' });
        doc.text((addr.street || '') + ', ' + (addr.city || ''), rightX, y + 22, { align: 'right' });
        doc.text((addr.state || '') + ' - ' + (addr.zipCode || '') + ', ' + (addr.country || 'India'), rightX, y + 27, { align: 'right' });

        y += 36;
        doc.setDrawColor(...LIGHT_GRAY);
        doc.line(margin, y, pageWidth - margin, y);
        y += 6;

        // ===================== ORDER INFO BAR =====================
        doc.setFillColor(245, 243, 238);
        doc.rect(margin, y - 3, contentWidth, 20, 'F');
        doc.setDrawColor(...LIGHT_GRAY);
        doc.rect(margin, y - 3, contentWidth, 20, 'S');

        doc.setFontSize(7.5);
        doc.setTextColor(...DARK);
        const colW = contentWidth / 4;
        const details = [
            { label: 'Order Number', value: orderId },
            { label: 'Order Date', value: orderDate },
            { label: 'Invoice Number', value: invoiceNo },
            { label: 'Invoice Date', value: invoiceDate },
        ];
        details.forEach((d, i) => {
            const x = margin + colW * i + 4;
            doc.setFont('helvetica', 'bold');
            doc.text(d.label + ':', x, y + 3);
            doc.setFont('helvetica', 'normal');
            doc.text(d.value, x, y + 9);
        });

        y += 24;

        // ===================== ITEMS TABLE =====================
        const GST_RATE = 18;
        const halfGst = GST_RATE / 2;

        const tableBody = order.orderItems.map((item, i) => {
            const unitPrice = item.price || 0;
            const qty = item.quantity || 1;
            const totalAmt = unitPrice * qty;
            const gstAmt = totalAmt * GST_RATE / (100 + GST_RATE);
            const netAmt = totalAmt - gstAmt;
            const cgst = gstAmt / 2;
            const sgst = gstAmt / 2;

            return [
                String(i + 1),
                item.name || 'Product',
                Rs + fmt(unitPrice),
                String(qty),
                Rs + netAmt.toFixed(2),
                halfGst + '%',
                Rs + cgst.toFixed(2),
                halfGst + '%',
                Rs + sgst.toFixed(2),
                Rs + fmt(totalAmt),
            ];
        });

        if (order.shippingPrice > 0) {
            tableBody.push([
                String(tableBody.length + 1),
                'Shipping Charges',
                '',
                '',
                Rs + (order.shippingPrice || 0).toFixed(2),
                halfGst + '%',
                Rs + '0.00',
                halfGst + '%',
                Rs + '0.00',
                Rs + fmt(order.shippingPrice),
            ]);
        }

        autoTable(doc, {
            startY: y,
            head: [[
                { content: 'Sl.', styles: { halign: 'center' } },
                'Description',
                'Unit Price',
                { content: 'Qty', styles: { halign: 'center' } },
                'Net Amt',
                { content: 'CGST\nRate', styles: { halign: 'center' } },
                { content: 'CGST\nAmt', styles: { halign: 'right' } },
                { content: 'SGST\nRate', styles: { halign: 'center' } },
                { content: 'SGST\nAmt', styles: { halign: 'right' } },
                { content: 'Total', styles: { halign: 'right' } },
            ]],
            body: tableBody,
            theme: 'grid',
            headStyles: {
                fillColor: DARK,
                textColor: WHITE,
                fontSize: 6.5,
                fontStyle: 'bold',
                cellPadding: 3,
            },
            bodyStyles: {
                fontSize: 7,
                textColor: GRAY,
                cellPadding: 3,
            },
            columnStyles: {
                0: { cellWidth: 10, halign: 'center' },
                1: { cellWidth: 45 },
                2: { cellWidth: 18, halign: 'right' },
                3: { cellWidth: 10, halign: 'center' },
                4: { cellWidth: 20, halign: 'right' },
                5: { cellWidth: 12, halign: 'center' },
                6: { cellWidth: 18, halign: 'right' },
                7: { cellWidth: 12, halign: 'center' },
                8: { cellWidth: 18, halign: 'right' },
                9: { cellWidth: 20, halign: 'right' },
            },
            margin: { left: margin, right: margin },
        });

        y = doc.lastAutoTable.finalY + 4;

        // ===================== TOTALS =====================
        const totalsX = pageWidth - margin - 82;
        const totalsW = 82;
        const itemsTotal = order.orderItems.reduce((sum, item) => sum + (item.price || 0) * (item.quantity || 1), 0);
        const totalGst = itemsTotal * GST_RATE / (100 + GST_RATE);
        const totalCgst = totalGst / 2;
        const totalSgst = totalGst / 2;

        const tRows = [
            ['Subtotal (incl. GST)', Rs + fmt(itemsTotal)],
            ['CGST (' + halfGst + '%)', Rs + totalCgst.toFixed(2)],
            ['SGST (' + halfGst + '%)', Rs + totalSgst.toFixed(2)],
            ['Shipping', (order.shippingPrice === 0 ? 'FREE' : Rs + fmt(order.shippingPrice))],
        ];
        if (order.discountAmount > 0) {
            const discLabel = 'Discount' + (order.couponApplied ? ' (' + order.couponApplied + ')' : '');
            tRows.push([discLabel, '-' + Rs + fmt(order.discountAmount)]);
        }

        const boxH = 10 + tRows.length * 6 + 12;
        doc.setFillColor(245, 243, 238);
        doc.rect(totalsX - 2, y, totalsW + 2, boxH, 'F');
        doc.setDrawColor(...LIGHT_GRAY);
        doc.rect(totalsX - 2, y, totalsW + 2, boxH, 'S');

        doc.setFontSize(7);
        doc.setTextColor(...GRAY);
        let ty = y + 6;
        tRows.forEach(function (row) {
            doc.setFont('helvetica', 'normal');
            doc.text(row[0], totalsX + 2, ty);
            doc.text(row[1], totalsX + totalsW - 4, ty, { align: 'right' });
            ty += 6;
        });

        doc.setDrawColor(...GOLD);
        doc.setLineWidth(0.5);
        doc.line(totalsX, ty - 1, totalsX + totalsW, ty - 1);
        ty += 5;
        doc.setFontSize(9);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(...DARK);
        doc.text('TOTAL', totalsX + 2, ty);
        doc.text(Rs + fmt(order.totalPrice), totalsX + totalsW - 4, ty, { align: 'right' });

        y = y + boxH + 6;

        // ===================== AMOUNT IN WORDS =====================
        doc.setFillColor(245, 243, 238);
        doc.rect(margin, y, contentWidth, 14, 'F');
        doc.setDrawColor(...LIGHT_GRAY);
        doc.rect(margin, y, contentWidth, 14, 'S');

        doc.setFontSize(7);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(...DARK);
        doc.text('Amount in Words:', margin + 4, y + 5);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(...GRAY);
        doc.text(numberToWords(order.totalPrice || 0), margin + 4, y + 10);

        y += 20;

        // ===================== PAYMENT & STATUS =====================
        const payLabels = { COD: 'Cash on Delivery', Card: 'Credit/Debit Card', UPI: 'UPI Payment', NetBanking: 'Net Banking' };
        const halfW = contentWidth / 2 - 4;

        doc.setDrawColor(...LIGHT_GRAY);
        doc.rect(margin, y, halfW, 18, 'S');
        doc.rect(margin + halfW + 8, y, halfW, 18, 'S');

        doc.setFontSize(7);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(...DARK);
        doc.text('Payment Method:', margin + 4, y + 5);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(...GRAY);
        doc.text(payLabels[order.paymentMethod] || order.paymentMethod || 'COD', margin + 4, y + 11);
        doc.text(order.isPaid ? 'PAID' : 'Payment Pending', margin + 4, y + 15);

        doc.setFont('helvetica', 'bold');
        doc.setTextColor(...DARK);
        doc.text('Order Status:', margin + halfW + 12, y + 5);
        doc.setFont('helvetica', 'normal');
        const statusColor2 = order.status === 'Delivered' ? GREEN : GRAY;
        doc.setTextColor(...statusColor2);
        doc.text(order.status || 'Processing', margin + halfW + 12, y + 11);

        y += 26;

        // ===================== SIGNATORY =====================
        doc.setDrawColor(...LIGHT_GRAY);
        doc.rect(pageWidth - margin - 70, y, 70, 24, 'S');
        doc.setFontSize(7);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(...DARK);
        doc.text('For Scentify Pvt. Ltd.', pageWidth - margin - 66, y + 8);
        doc.setFont('helvetica', 'italic');
        doc.setTextColor(...GRAY);
        doc.text('Authorized Signatory', pageWidth - margin - 66, y + 18);

        y += 30;

        // ===================== FOOTER =====================
        doc.setDrawColor(...GOLD);
        doc.setLineWidth(0.5);
        doc.line(margin, y, pageWidth - margin, y);

        doc.setFontSize(6);
        doc.setTextColor(150, 150, 150);
        doc.setFont('helvetica', 'normal');
        doc.text('This is a computer-generated invoice and does not require a physical signature.', pageWidth / 2, y + 6, { align: 'center' });
        doc.text('Scentify Pvt. Ltd. | CIN: U20299MH2022PTC123456 | GSTIN: 27SCENTIFY1Z5', pageWidth / 2, y + 11, { align: 'center' });
        doc.text('For queries, contact support@scentify.com or call +91 98765 43210', pageWidth / 2, y + 16, { align: 'center' });

        // ===================== SAVE =====================
        doc.save('Scentify_Invoice_' + invoiceNo + '.pdf');
    } catch (err) {
        console.error('Invoice generation error:', err);
        alert('Failed to generate invoice. Please try again. Error: ' + err.message);
    }
}
