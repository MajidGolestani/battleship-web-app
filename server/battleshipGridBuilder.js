
export function generateRandomLayout(N, shipSizes) {
    const grid = Array(N)
        .fill(null)
        .map(() => Array(N).fill(0));

    const placedShips = [];


    const sortedSizes = [...shipSizes].sort((a, b) => b - a);

    for (const size of sortedSizes) {
        let placed = false;
        let attempts = 0;

        while (!placed && attempts < 1000) {
            attempts++;

            const isHorizontal = Math.random() < 0.5;
            const x = Math.floor(Math.random() * N);
            const y = Math.floor(Math.random() * N);

            if (isAreaSafe(grid, N, x, y, size, isHorizontal)) {
                const coords = [];

                for (let i = 0; i < size; i++) {
                    const currentX = isHorizontal ? x : x + i;
                    const currentY = isHorizontal ? y + i : y;

                    grid[currentX][currentY] = 1;
                    coords.push({ x: currentX, y: currentY, hit: false });
                }

                placedShips.push({
                    size,
                    coordinates: coords,
                    sunk: false
                });

                placed = true;
            }
        }


        if (!placed) {
            return generateRandomLayout(N, shipSizes);
        }
    }

    return placedShips;
}

function isAreaSafe(grid, N, x, y, size, isHorizontal) {
    if (isHorizontal && y + size > N) return false;
    if (!isHorizontal && x + size > N) return false;


    const startX = Math.max(0, x - 1);
    const endX = isHorizontal
        ? Math.min(N - 1, x + 1)
        : Math.min(N - 1, x + size);

    const startY = Math.max(0, y - 1);
    const endY = isHorizontal
        ? Math.min(N - 1, y + size)
        : Math.min(N - 1, y + 1);

    for (let r = startX; r <= endX; r++) {
        for (let c = startY; c <= endY; c++) {
            if (grid[r][c] === 1) {
                return false;
            }
        }
    }

    return true;
}