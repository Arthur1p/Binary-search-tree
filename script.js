class TreeNode {
    constructor(value) {
        this.value = value;
        this.left = null;
        this.right = null;
        this.x = 0;
        this.y = 0;
        this.id = Math.random().toString(36).substr(2, 9);
    }
}

class BinaryTree {
    constructor() {
        this.root = null;
        this.nodePositions = new Map();
        this.levelHeight = 80;
        this.nodeSpacing = 150;
        this.animationDelay = 800;
    }

    insert(value) {
        const newNode = new TreeNode(value);
        const insertionPath = [];
        
        if (this.root === null) {
            this.root = newNode;
            this.root.x = 0;
            this.root.y = 0;
            this.nodePositions.set(newNode.id, {x: 0, y: 0});
            insertionPath.push({node: newNode, isNew: true});
            return insertionPath;
        }
        
        let currentNode = this.root;
        insertionPath.push({node: currentNode, isNew: false});
        
        while (true) {
            if (value < currentNode.value) {
                if (currentNode.left === null) {
                    currentNode.left = newNode;
                    this.calculatePositions();
                    insertionPath.push({node: newNode, isNew: true});
                    break;
                } else {
                    currentNode = currentNode.left;
                    insertionPath.push({node: currentNode, isNew: false});
                }
            } else if (value > currentNode.value) {
                if (currentNode.right === null) {
                    currentNode.right = newNode;
                    this.calculatePositions();
                    insertionPath.push({node: newNode, isNew: true});
                    break;
                } else {
                    currentNode = currentNode.right;
                    insertionPath.push({node: currentNode, isNew: false});
                }
            } else {
                // Valor duplicado - não inserir
                insertionPath.push({node: currentNode, isDuplicate: true});
                break;
            }
        }
        
        return insertionPath;
    }

    calculatePositions() {
        this.nodePositions.clear();
        if (!this.root) return;
        
        const calculate = (node, x, y, level) => {
            if (!node) return;
            
            node.x = x;
            node.y = y;
            this.nodePositions.set(node.id, {x, y});
            
            const horizontalSpacing = this.nodeSpacing / Math.pow(1.5, level);
            
            if (node.left) {
                calculate(node.left, x - horizontalSpacing, y + this.levelHeight, level + 1);
            }
            
            if (node.right) {
                calculate(node.right, x + horizontalSpacing, y + this.levelHeight, level + 1);
            }
        };
        
        calculate(this.root, 0, 0, 1);
    }

    clear() {
        this.root = null;
        this.nodePositions.clear();
    }
}

// Inicialização da aplicação
const tree = new BinaryTree();
const treeContainer = document.getElementById('tree');
const numberInput = document.getElementById('number-input');
const insertBtn = document.getElementById('insert-btn');
const clearBtn = document.getElementById('clear-btn');
const insertionInfo = document.getElementById('insertion-info');

// Função para renderizar a árvore
function renderTree(insertionPath = []) {
    treeContainer.innerHTML = '';
    
    // Desenhar linhas primeiro (para ficarem atrás dos nós)
    drawLines(tree.root);
    
    // Desenhar nós
    tree.nodePositions.forEach((position, nodeId) => {
        const node = findNodeById(tree.root, nodeId);
        if (node) {
            drawNode(node, position, insertionPath);
        }
    });
    
    // Ajustar a visualização para centralizar a árvore
    centerTreeView();
}

function drawLines(node, parentX = 0, parentY = 0) {
    if (!node) return;
    
    const nodeX = tree.nodePositions.get(node.id).x;
    const nodeY = tree.nodePositions.get(node.id).y;
    
    if (parentX !== 0 || parentY !== 0) {
        const line = document.createElement('div');
        line.className = 'line';
        
        const length = Math.sqrt(Math.pow(nodeX - parentX, 2) + Math.pow(nodeY - parentY, 2));
        const angle = Math.atan2(nodeY - parentY, nodeX - parentX) * 180 / Math.PI;
        
        line.style.width = `${length}px`;
        line.style.left = `${parentX + 25}px`;
        line.style.top = `${parentY + 25}px`;
        line.style.transform = `rotate(${angle}deg)`;
        
        treeContainer.appendChild(line);
    }
    
    drawLines(node.left, nodeX, nodeY);
    drawLines(node.right, nodeX, nodeY);
}

function drawNode(node, position, insertionPath) {
    const nodeElement = document.createElement('div');
    nodeElement.className = 'node';
    nodeElement.textContent = node.value;
    nodeElement.style.left = `${position.x + treeContainer.offsetWidth / 2 - 25}px`;
    nodeElement.style.top = `${position.y + 20}px`;
    nodeElement.id = node.id;
    
    // Verificar se este nó está no caminho de inserção
    const pathNode = insertionPath.find(item => item.node.id === node.id);
    if (pathNode) {
        if (pathNode.isNew) {
            nodeElement.classList.add('new');
        } else if (!pathNode.isDuplicate) {
            nodeElement.classList.add('highlight');
        }
    }
    
    treeContainer.appendChild(nodeElement);
}

function findNodeById(node, id) {
    if (!node) return null;
    if (node.id === id) return node;
    
    const leftResult = findNodeById(node.left, id);
    if (leftResult) return leftResult;
    
    return findNodeById(node.right, id);
}

function centerTreeView() {
    if (tree.nodePositions.size === 0) return;
    
    let minX = Infinity, maxX = -Infinity;
    tree.nodePositions.forEach(position => {
        minX = Math.min(minX, position.x);
        maxX = Math.max(maxX, position.x);
    });
    
    const centerX = (minX + maxX) / 2;
    treeContainer.scrollLeft = (treeContainer.scrollWidth - treeContainer.clientWidth) / 2;
}

// Event Listeners
insertBtn.addEventListener('click', () => {
    const value = parseInt(numberInput.value);
    if (isNaN(value)) {
        insertionInfo.textContent = 'Por favor, insira um número válido.';
        return;
    }
    
    const insertionPath = tree.insert(value);
    
    if (insertionPath[insertionPath.length - 1].isDuplicate) {
        insertionInfo.textContent = `O valor ${value} já existe na árvore e não será inserido novamente.`;
        renderTree(insertionPath);
        
        // Remover destaque após um tempo
        setTimeout(() => {
            renderTree();
        }, tree.animationDelay);
    } else {
        insertionInfo.textContent = `Valor ${value} inserido com sucesso!`;
        renderTree(insertionPath);
        
        // Remover destaque após um tempo
        setTimeout(() => {
            renderTree();
        }, tree.animationDelay);
    }
    
    numberInput.value = '';
    numberInput.focus();
});

clearBtn.addEventListener('click', () => {
    tree.clear();
    renderTree();
    insertionInfo.textContent = 'Árvore limpa. Insira um novo número para começar.';
});

numberInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        insertBtn.click();
    }
});

// Renderizar árvore vazia inicialmente
renderTree();