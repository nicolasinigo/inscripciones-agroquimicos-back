 const paginacion = (offset, total_paginas) => {
  let anterior;
  let posterior;

  if (offset === 0) {
    anterior = false;
  } else if (offset > 0) {
    anterior = true;
  }

  if ((total_paginas - 1) * 10 > offset) {
    posterior = true;
  } else if (
    offset > (total_paginas - 1) * 10 ||
    offset === (total_paginas - 1) * 10
  ) {
    posterior = false;
  }

  return { anterior, posterior };
};

module.exports = {
  paginacion
} 