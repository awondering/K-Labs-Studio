(function () {
  // Common glyphs in the bundled regular and bold fonts; other text uses the device's fonts.
  const fontRanges = [[0,0],[2,2],[13,13],[32,126],[160,383],[399,399],[402,402],[416,417],[431,432],[496,496],[506,511],[536,539],[567,567],[601,601],[700,700],[710,711],[713,713],[728,733],[755,755],[768,769],[771,771],[777,777],[783,783],[803,803],[900,906],[908,908],[910,929],[931,974],[977,978],[982,982],[1024,1158],[1160,1299],[7680,7681],[7742,7743],[7808,7813],[7838,7838],[7840,7929],[8013,8013],[8192,8203],[8208,8209],[8211,8213],[8215,8222],[8224,8226],[8229,8231],[8240,8240],[8242,8243],[8249,8250],[8252,8252],[8260,8260],[8304,8304],[8308,8334],[8355,8356],[8358,8364],[8369,8369],[8377,8378],[8380,8381],[8453,8453],[8467,8467],[8470,8470],[8482,8482],[8486,8486],[8494,8494],[8539,8542],[8706,8706],[8710,8710],[8719,8719],[8721,8722],[8730,8730],[8734,8734],[8747,8747],[8776,8776],[8800,8800],[8804,8805],[9674,9674],[60929,60930],[63171,63171],[64257,64260],[65279,65279],[65532,65533]];
  let libraries;
  let generation = 0;
  let prepared = null;
  let measureContext;

  const primaryText = '#202020';
  const secondaryText = '#686868';
  const accent = '#A52A36';

  const studioLogoPath = 'assets/logo.svg';
  const studioUrl = 'https://studio.klabs.co.nz';
  let studioLogo;

  function signatureMarkup() {
    return `<a class="customer-document-signature" href="${studioUrl}" target="_blank" rel="noopener noreferrer"><img src="${studioLogoPath}" width="18" height="18" alt=""><span>Powered by <strong>K-Labs Studio</strong></span></a>`;
  }

  function businessLinesMarkup(lines, profile, escape) {
    const postalFields = ['addressLine1', 'addressLine2', 'cityTown', 'postcode', 'country'];
    const postal = new Set(postalFields.map((key) => String(profile?.[key] || '').trim()).filter(Boolean));
    const address = lines.filter((line) => postal.has(line));
    const contact = lines.filter((line) => !postal.has(line));
    return [contact, address].filter((group) => group.length).map((group) =>
      `<div class="customer-document-business-lines">${group.map((line) => `<span>${escape(line)}</span>`).join('')}</div>`).join('');
  }

  function businessFooterContent(footer, signature = null) {
    const groups = Array.from(footer.querySelectorAll('.customer-document-business-lines'), (group) => ({
      width: 215,
      stack: Array.from(group.querySelectorAll('span'), (line) =>
        textNode(line.textContent.trim(), { fontSize: 9, color: secondaryText }, 215))
    }));
    const name = footer.querySelector('strong')?.textContent.trim();
    if (!name && !groups.length && !signature) return [];
    return [{
      ...(signature ? { unbreakable: true } : {}),
      stack: [
        ...(name ? [textNode(name, { bold: true, fontSize: 9, margin: [0, 0, 0, 3] }, 490)] : []),
        ...(groups.length ? [{ columns: groups, columnGap: 24 }] : []),
        ...(signature ? [{ ...signature, margin: [0, 8, 0, 0] }] : [])
      ],
      margin: [0, 9, 0, 0]
    }];
  }

  async function signatureMarkupForPdf(node) {
    if (!node.querySelector('.customer-document-signature')) return null;
    if (!studioLogo) {
      studioLogo = fetch(studioLogoPath).then(async (response) => {
        if (!response.ok) throw new Error('Studio signature logo could not be loaded.');
        return response.text();
      }).catch((error) => {
        studioLogo = null;
        console.warn('[K-Labs Studio] PDF signature logo unavailable:', error);
        return '';
      });
    }
    const svg = await studioLogo;
    return {
      columns: [
        { width: '*', text: '' },
        ...(svg ? [{ svg, width: 13.5, margin: [0, 0, 5, 0] }] : []),
        { width: 'auto', text: [
          { text: 'Powered by ', link: studioUrl },
          { text: 'K-Labs Studio', bold: true, link: studioUrl }
        ], color: secondaryText, fontSize: 8, margin: [0, 2, 0, 0] }
      ],
      margin: [0, 12, 0, 0]
    };
  }

  function isStandaloneIOS() {
    return navigator.standalone === true ||
      (/iPhone|iPad|iPod/.test(navigator.userAgent) && window.matchMedia('(display-mode: standalone)').matches);
  }

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = src;
      script.onload = resolve;
      script.onerror = () => reject(new Error('The PDF tools could not be loaded.'));
      document.head.appendChild(script);
    });
  }

  function loadLibraries() {
    if (!libraries) {
      libraries = loadScript('js/vendor/pdfmake/pdfmake-0.2.20.min.js')
        .then(() => loadScript('js/vendor/pdfmake/vfs_fonts.js'))
        .catch((error) => { libraries = null; throw error; });
    }
    return libraries;
  }

  function requireText(node, selector) {
    const element = node.querySelector(selector);
    if (!element) throw new Error('The invoice preview is incomplete.');
    return element.textContent.trim();
  }

  function needsSystemFont(text) {
    return Array.from(text).some((char) => {
      const code = char.codePointAt(0);
      return char !== '\n' && !fontRanges.some(([first, last]) => code >= first && code <= last);
    });
  }

  function textNode(value, options, width) {
    const text = String(value || '');
    const size = options.fontSize || 10;
    if (!measureContext) measureContext = document.createElement('canvas').getContext('2d');
    if (!measureContext) throw new Error('The PDF text renderer is unavailable.');
    measureContext.font = `${options.bold ? 'bold ' : ''}${size}px "Helvetica Neue", sans-serif`;
    if (!needsSystemFont(text)) {
      const wrapped = text.replace(/\S+/gu, (word) => {
        if (measureContext.measureText(word).width <= width * 0.85) return word;
        const parts = [];
        let part = '';
        for (const char of word) {
          if (part && measureContext.measureText(part + char).width > width * 0.85) {
            parts.push(part);
            part = '';
          }
          part += char;
        }
        parts.push(part);
        return parts.join('\n');
      });
      return { text: wrapped, ...options };
    }
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    if (!context) throw new Error('The PDF text renderer is unavailable.');
    const font = `${options.bold ? 'bold ' : ''}${size * 2}px "Helvetica Neue", sans-serif`;
    context.font = font;
    const segments = typeof Intl.Segmenter === 'function'
      ? Array.from(new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(text), (part) => part.segment)
      : Array.from(text);
    const lines = [];
    let line = '';
    for (const segment of segments) {
      if (segment === '\n') { lines.push(line); line = ''; continue; }
      if (line && context.measureText(line + segment).width > width * 2 - 4) {
        lines.push(line);
        line = '';
      }
      line += segment;
    }
    lines.push(line);
    const images = lines.map((value) => {
      canvas.width = Math.ceil(width * 2);
      canvas.height = Math.ceil(size * 3);
      context.font = font;
      context.textBaseline = 'middle';
      context.fillStyle = options.color || primaryText;
      context.fillText(value, 2, canvas.height / 2);
      return { image: canvas.toDataURL('image/png'), width };
    });
    return { stack: images, margin: options.margin || 0 };
  }

  function documentDefinition(node, logo, signature = null) {
    // logo: null (text-only heading), { svg } for the legacy K-Labs vector mark, or { image } for an uploaded raster logo.
    const text = (value, options = {}, width = 490) => textNode(value, options, width);
    const label = (value) => text(value.toUpperCase(), { fontSize: 8, bold: true, color: secondaryText });
    const heading = requireText(node, '.invoice-document__heading h3');
    const business = (node.querySelector('.invoice-document__brand span')?.textContent || '').trim();
    const eyebrow = node.querySelector('.invoice-document__eyebrow')?.textContent.trim().toUpperCase() || '';
    const address = Array.from(node.querySelectorAll('.invoice-document__address p'), (p) => text(p.textContent.trim(), {}, 215));
    const metadata = Array.from(node.querySelectorAll('.invoice-document__metadata div'), (row) => ({
      columns: [
        { width: 100, ...text(requireText(row, 'dt'), { color: secondaryText }, 100) },
        { width: '*', ...text(requireText(row, 'dd'), { alignment: 'right' }, 130) }
      ], columnGap: 6, margin: [0, 0, 0, 5]
    }));
    const description = node.querySelector('.invoice-document__description');
    const financial = Array.from(node.querySelectorAll('.invoice-document__amount-row'), (row) => {
      const balance = row.classList.contains('invoice-document__balance');
      const bold = balance || row.classList.contains('invoice-document__total');
      const amount = requireText(row, 'dd');
      const emphasiseBalance = balance && amount;
      return [text(requireText(row, 'dt'), { bold, color: emphasiseBalance ? accent : secondaryText }, 185),
        text(amount, { alignment: 'right', bold, color: emphasiseBalance ? accent : primaryText }, 100)];
    });
    if (!financial.length) throw new Error('The invoice totals are missing.');
    const paymentRows = Array.from(node.querySelectorAll('.invoice-document__payments tr'), (row) =>
      Array.from(row.querySelectorAll('th,td'), (cell, index) =>
        text(cell.textContent.trim(), { bold: cell.tagName === 'TH', color: cell.tagName === 'TH' ? secondaryText : primaryText, alignment: index === 2 ? 'right' : 'left' }, index === 2 ? 110 : 180)));
    const footer = node.querySelector('.invoice-document__footer');
    if (!footer) throw new Error('The invoice footer is missing.');
    const content = [
      { columns: [
        { width: '*', columns: logo
          ? [logo.svg ? { svg: logo.svg, width: 29 } : { image: logo.image, fit: [120, 44] },
             ...(business ? [{ width: '*', ...text(business, { fontSize: 13, bold: true }, 200), margin: [9, 4, 0, 0] }] : [])]
          : [{ width: '*', ...text(business, { fontSize: 17, bold: true }, 250) }] },
        { width: 160, stack: [...(eyebrow ? [text(eyebrow, { fontSize: 8, color: secondaryText, alignment: 'right' }, 160)] : []),
          text(heading, { fontSize: 22, alignment: 'right' }, 160)] }
      ], margin: [0, 0, 0, 12] },
      { canvas: [{ type: 'line', x1: 0, y1: 0, x2: 493, y2: 0, lineWidth: 1.5, lineColor: accent }] }
    ];
    const draft = node.querySelector('.invoice-document__draft');
    if (draft) content.push(text(draft.textContent.trim(), { bold: true, color: accent, margin: [0, 12, 0, 0] }));
    content.push({ columns: [
      { width: 225, stack: [label('Bill to'), ...address] },
      { width: '*', stack: metadata }
    ], columnGap: 24, margin: [0, 14, 0, 0] });
    if (description) {
      const paragraphs = Array.from(description.querySelectorAll('p'), (p) =>
        text(p.textContent.trim(), { fontSize: p.classList.contains('invoice-document__detail') ? 9.5 : 12, margin: [0, 5, 0, 0] }));
      const parts = Array.from(description.querySelectorAll('.customer-document-components li'));
      const sections = [label('Description'), ...paragraphs];
      if (parts.length) {
        // Pair consecutive components so reading order continues naturally
        // across page breaks: left-to-right, then the next row.
        const rows = Array.from({ length: Math.ceil(parts.length / 2) }, (_, index) => [
          text(parts[index * 2].textContent.trim(), { fontSize: 9, margin: [0, 0, 0, 3] }, 235),
          parts[index * 2 + 1]
            ? text(parts[index * 2 + 1].textContent.trim(), { fontSize: 9, margin: [0, 0, 0, 3] }, 235)
            : ''
        ]);
        sections.push(label('Components'), {
          table: { widths: ['*', '*'], body: rows, dontBreakRows: true },
          layout: {
            hLineWidth: () => 0, vLineWidth: () => 0,
            paddingLeft: () => 0, paddingRight: () => 12,
            paddingTop: () => 0, paddingBottom: () => 0
          }
        });
      }
      content.push({ stack: sections, margin: [0, 12, 0, 0] });
    }
    content.push({ columns: [{ width: '*', text: '' }, { width: 290, stack: [label('Summary'),
      { table: { widths: ['*', 100], body: financial }, layout: 'noBorders', margin: [0, 5, 0, 0] }] }],
    margin: [0, 18, 0, 0] });
    const paymentContent = paymentRows.length ? [{
      stack: [label('Payments received'), { table: { headerRows: 1, keepWithHeaderRows: 1, widths: ['*', '*', 110], body: paymentRows }, layout: 'lightHorizontalLines', margin: [0, 5, 0, 0] }],
      margin: [0, 12, 0, 0]
    }] : [];
    const footerContent = businessFooterContent(footer, signature);
    if (signature && paymentRows.length > 0 && paymentRows.length <= 5) {
      // For a short payment history, move the payment block with the business
      // footer rather than leave a nearly empty final page containing only the footer.
      content.push({ unbreakable: true, stack: [...paymentContent, ...footerContent] });
    } else content.push(...paymentContent, ...footerContent);
    return { pageSize: 'A4', pageMargins: [51, 45, 51, 45], defaultStyle: { font: 'Roboto', fontSize: 10, color: primaryText }, content };
  }

  function imageLoads(src) {
    return new Promise((resolve) => {
      const image = new Image();
      image.onload = () => resolve(!!image.naturalWidth);
      image.onerror = () => resolve(false);
      image.src = src;
    });
  }

  // The issuing business logo is independent of the Studio footer and may be absent.
  async function documentLogo(node) {
    const element = node.querySelector('.invoice-document__logo, .view-quote__logo');
    const src = element ? element.getAttribute('src') || '' : '';
    if (!src) return null;
    if (/^data:image\/(png|jpeg|webp);base64,/.test(src)) {
      return /^data:image\/webp/.test(src) || !(await imageLoads(src)) ? await rasterised(src) : { image: src };
    }
    try {
      const response = await fetch(src);
      if (!response.ok) return null;
      const text = await response.text();
      return /^\s*<svg[\s>]/i.test(text) ? { svg: text } : null;
    } catch (error) { return null; }
  }

  // pdfmake embeds PNG and JPEG only: WebP (and anything the engine cannot read) is redrawn as PNG, or dropped.
  async function rasterised(src) {
    if (!(await imageLoads(src))) return null;
    const image = new Image();
    await new Promise((resolve) => { image.onload = resolve; image.src = src; });
    const canvas = document.createElement('canvas');
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    const context = canvas.getContext('2d');
    if (!context) return null;
    context.drawImage(image, 0, 0);
    return { image: canvas.toDataURL('image/png') };
  }

  function jobDocumentDefinition(node, logo, title) {
    const header = node.querySelector('.invoice-document__header');
    const details = node.querySelector('.invoice-document__details');
    const business = node.querySelector('.view-quote__business');
    const footer = node.querySelector('.customer-document-business-footer');
    const businessLines = Array.from(business?.querySelectorAll('strong, span') || [], (line) =>
      textNode(line.textContent.trim(), { bold: line.tagName === 'STRONG', fontSize: line.tagName === 'STRONG' ? 14 : 9,
        color: line.tagName === 'STRONG' ? primaryText : secondaryText }, 300));
    const heading = { text: title, fontSize: 20, alignment: 'right', width: 170 };
    const brand = logo?.svg ? { svg: logo.svg, width: 29 } : logo?.image ? { image: logo.image, fit: [100, 35] } : null;
    const businessIdentity = brand
      ? { columns: [brand, { width: '*', stack: businessLines, margin: [9, 4, 0, 0] }] }
      : { stack: businessLines };
    const content = [
      { columns: [{ width: '*', ...businessIdentity }, heading], margin: [0, 0, 0, 12] },
      { canvas: [{ type: 'line', x1: 0, y1: 0, x2: 493, y2: 0, lineWidth: 1.5, lineColor: accent }], margin: [0, 0, 0, 8] }
    ];
    if (details) {
      const address = Array.from(details.querySelectorAll('.invoice-document__address p'), (line, index) =>
        textNode(line.textContent.trim(), { bold: index === 0 }, 215));
      const metadata = Array.from(details.querySelectorAll('.invoice-document__metadata div'), (row) => ({
        columns: [
          { width: 107, ...textNode(requireText(row, 'dt'), { color: secondaryText }, 107) },
          { width: '*', ...textNode(requireText(row, 'dd'), { alignment: 'right' }, 150) }
        ], columnGap: 6, margin: [0, 0, 0, 4]
      }));
      content.push({ columns: [
        { width: 225, stack: [{ text: 'CUSTOMER', fontSize: 8, bold: true, color: secondaryText }, ...address] },
        { width: '*', stack: metadata }
      ], columnGap: 24, margin: [0, 3, 0, 10] });
    }
    function addSection(element) {
      if (element === header || element === details || element === business || element === footer || element.matches('.customer-document-signature')) return;
      const children = Array.from(element.children);
      if (children.length === 2 && children[0].tagName === 'SPAN' && children[1].tagName === 'STRONG') {
        content.push({ columns: [
          { width: 145, ...textNode(children[0].textContent.trim(), {
            color: element.classList?.contains('view-quote__balance-owing') ? accent : secondaryText
          }, 145) },
          { width: '*', ...textNode(children[1].textContent.trim(), {
            bold: true, alignment: 'right', color: element.classList?.contains('view-quote__balance-owing') ? accent : primaryText
          }, 335) }
        ], columnGap: 10, margin: [0, 0, 0, 5] });
      } else if (children.length && element.tagName !== 'P') {
        children.forEach(addSection);
      } else {
        // Delivery addresses have explicit line breaks in the preview.
        const value = Array.from(element.childNodes, (child) => child.nodeName === 'BR' ? '\n' : child.textContent).join('').trim();
        if (value) content.push(textNode(value, {
          bold: element.tagName === 'SPAN', fontSize: element.tagName === 'LI' ? 9 : 10,
          color: element.tagName === 'SPAN' || element.classList?.contains('view-quote__confirmation') ? secondaryText : primaryText,
          margin: [0, 0, 0, element.tagName === 'LI' ? 2 : 5]
        }, 490));
      }
    }
    for (const section of node.children) {
      const firstRow = content.length;
      addSection(section);
      if (section.matches('.view-quote__pricing')) {
        content.push({ stack: content.splice(firstRow), margin: [0, 4, 0, 6] });
      }
    }
    if (footer) content.push(...businessFooterContent(footer));
    return { pageSize: 'A4', pageMargins: [51, 45, 51, 45], defaultStyle: { font: 'Roboto', fontSize: 10, color: primaryText }, content };
  }

  async function create(node) {
    await loadLibraries();
    const [logo, signature] = await Promise.all([documentLogo(node), signatureMarkupForPdf(node)]);
    const jobTitle = node.getAttribute('data-job-document-title');
    const definition = jobTitle
      ? jobDocumentDefinition(node, logo, jobTitle)
      : documentDefinition(node, logo, signature);
    if (signature && jobTitle) {
      const content = definition.content;
      content.push({ stack: [signature], margin: [0, 0, 0, 0] });
    }
    return new Promise((resolve, reject) => {
      let timeout;
      try {
        const stream = window.pdfMake.createPdf(definition).getStream();
        const chunks = [];
        timeout = window.setTimeout(() => reject(new Error('PDF preparation timed out.')), 30000);
        stream.on('data', (chunk) => chunks.push(chunk));
        stream.on('error', (error) => { window.clearTimeout(timeout); reject(error); });
        stream.on('end', () => { window.clearTimeout(timeout); resolve(new Blob(chunks, { type: 'application/pdf' })); });
        stream.end();
      } catch (error) {
        window.clearTimeout(timeout);
        reject(error);
      }
    });
  }

  function prepare(node, ...controls) {
    const serial = ++generation;
    const markup = node.outerHTML;
    if (prepared?.url) URL.revokeObjectURL(prepared.url);
    prepared = null;
    const buttons = controls.filter(Boolean);
    buttons.forEach((button) => { button.disabled = true; });
    const copy = node.cloneNode(true);
    return create(copy).then((blob) => {
      if (serial !== generation) return;
      if (!blob || blob.type !== 'application/pdf' || !blob.size) throw new Error('The PDF could not be created.');
      const jobTitle = copy.getAttribute('data-job-document-title');
      const draft = !!copy.querySelector('.invoice-document__draft');
      const statement = !jobTitle && requireText(copy, '.invoice-document__heading h3') === 'Payment Statement';
      const file = copy.getAttribute(jobTitle ? 'data-job-document-file' : 'data-invoice-file') || '';
      const name = /^[A-Za-z0-9-]+$/.test(file) ? `${file}.pdf` : statement ? 'Payment-Statement.pdf' : draft ? 'Draft-Invoice.pdf' : 'Invoice.pdf';
      let shareFile = null;
      if (typeof File === 'function') {
        try { shareFile = new File([blob], name, { type: 'application/pdf' }); }
        catch { /* The prepared Blob is still available for download. */ }
      }
      prepared = { markup, blob, name, file: shareFile, url: URL.createObjectURL(blob) };
      buttons.forEach((button) => { button.disabled = false; });
    }).catch((error) => {
      if (serial !== generation) return;
      console.error('[K-Labs Studio] PDF preparation failed:', error);
      buttons.forEach((button) => { button.disabled = false; });
      prepared = { markup, error };
    });
  }

  function preparedDocument(node) {
    if (!prepared || prepared.markup !== node.outerHTML) {
      throw new Error('The PDF is not ready. Close and reopen the preview.');
    }
    if (prepared.error) throw new Error('The PDF could not be prepared. Close and reopen the preview to try again.', { cause: prepared.error });
    return prepared;
  }

  function previewUrl(node) {
    return preparedDocument(node).url;
  }

  function clear() {
    generation += 1;
    if (prepared?.url) URL.revokeObjectURL(prepared.url);
    prepared = null;
  }

  function print(node) {
    const current = preparedDocument(node);
    const frame = document.createElement('iframe');
    frame.className = 'invoice-preview__print-frame';
    frame.setAttribute('aria-hidden', 'true');
    return new Promise((resolve, reject) => {
      let timer = window.setTimeout(() => {
        frame.remove();
        reject(new Error('The PDF print view did not open. Please try again.'));
      }, 15000);
      const fail = (error) => {
        window.clearTimeout(timer);
        frame.remove();
        reject(error);
      };
      frame.addEventListener('error', () => fail(new Error('The PDF print view could not be loaded.')), { once: true });
      frame.addEventListener('load', () => {
        const target = frame.contentWindow;
        if (!target) { fail(new Error('Could not open the PDF print view.')); return; }
        target.addEventListener('afterprint', () => window.setTimeout(() => frame.remove(), 0), { once: true });
        try {
          target.focus();
          target.print();
          window.clearTimeout(timer);
          resolve();
        } catch (error) { fail(error); }
      }, { once: true });
      frame.src = current.url;
      document.body.appendChild(frame);
    });
  }

  function share(node, { downloadOnly = false, nativeOnly = false, title, text } = {}) {
    const { file, blob, name } = preparedDocument(node);
    const shareData = { files: [file], title: title || name, ...(text ? { text } : {}) };
    let shareable = false;
    if (!downloadOnly && file && typeof navigator.share === 'function' && typeof navigator.canShare === 'function') {
      try { shareable = navigator.canShare({ files: [file] }); }
      catch { /* File sharing is unavailable. Offer the download instead. */ }
    }
    if (shareable) {
      // Invoke native sharing in the click gesture. Normalize synchronous browser errors
      // into the same recovery path as a rejected share promise.
      let handingOff;
      try { handingOff = navigator.share(shareData); }
      catch (error) { handingOff = Promise.reject(error); }
      return Promise.resolve(handingOff).then(() => 'shared', (error) => {
        if (error?.name === 'AbortError') return 'cancelled';
        throw error;
      });
    }
    if (nativeOnly) return Promise.resolve('unavailable');
    const link = document.createElement('a');
    if (!('download' in link) || typeof URL.createObjectURL !== 'function') {
      throw new Error('This browser cannot download the PDF directly. Try printing or use a browser with PDF downloads.');
    }
    const url = URL.createObjectURL(blob);
    link.href = url;
    link.download = name;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 60000);
    return Promise.resolve('downloaded');
  }

  window.KLABS_INVOICE_PDF = { isStandaloneIOS, signatureMarkup, businessLinesMarkup, prepare, previewUrl, print, share, clear };
})();
