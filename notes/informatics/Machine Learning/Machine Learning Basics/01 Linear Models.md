[^Date]: 2024.05.07
[^Title]: Linear Models
[^Tag]: Informatics, Machine Learning, Machine Learning Basics
[^Order]: 1

## Linear Regression

### Linear Regression Problem

给定$n$个样本$\mathcal D=\{(x_i,y_i)\}_{i=1}^{n}$，$x_i\in\mathbb R^{p}$，$y_i\in\mathbb R$，其中$x_i=(x_{i1},\dots,x_{ip})^\top$称为第$i$个样本的输入，$y_i$称为第$i$个样本的标签(label)。在“回归(regression)”问题中，我们希望找到一个函数$f$（称为“模型(model)”），使对于样本里的每个$x_i$，$f(x_i)$都尽可能准确地预测$y_i$，<u>并且在训练集之外的输入上表现一样好</u>。

如果我们预期数据大致以线性的方式分布，那么这就称为一个“线性回归问题(linear regression problem)”。在这里，“问题”预设了一个“关于世界的断言”，从而排除了一类“需要被考虑的可能世界”。在“线性回归问题”里，“数据大致以线性的方式分布”就是一个“关于世界的断言”，它使得我们不必考虑“数据以指数的方式分布”、“数据以二次函数的方式分布”等情况。

“数据大致以线性的方式分布”是“自然语言的关于世界的断言”。把这一断言用不同程度的数学语言形式化，我们得到的是“不同子类的”线性回归问题。一个形式化了的预设通常表现为一个概率分布。

为了配合之后想要介绍的机器学习工具，在本节我们这样形式化线性回归的预设：已知样本的输入分布在$\mathbb{R}^p$空间里，所以设$\beta=(\beta_0,\beta_1,\cdots,\beta_p)^\top \in \mathbb{R}^{p+1}$（为了计算方便，补了一个常数分量$\beta_0$；样本的输入$x_i$也补常数分量$1$，也即$x_i=(1,x_{i1},\dots,x_{ip})^\top\in\mathbb R^{p+1}$）。把样本的标签视为是由$y_i=x_i^\top\beta+\epsilon_i$生成的，其中$\epsilon_i$是噪声。噪声独立同分布，满足正态分布$\epsilon_i\sim\mathcal N(0,\sigma^2)$，也即$p(\epsilon_i)=\dfrac{1}{\sqrt{2\pi}\,\sigma}\exp\left(-\dfrac{\epsilon_i^{2}}{2\sigma^{2}}\right)$。其中，正态分布的假设来源于[中心极限定理](/post/294ruc/#中心极限定理)。那么，$y_i\sim\mathcal N(x_i^\top\beta,\sigma^2)$。

在这样的预设下，可以选择$\mathbb{R}^{p+1}$下的线性的模型

$$
f(x;\theta)=x^\top \theta
$$

其中$\theta\in \mathbb{R}^{p+1}$。“寻找$f$”等价于“寻找$\theta$”。令$\theta=(\theta_0,\theta_1,\dots,\theta_p)^\top\in\mathbb R^{p+1}$，也就是要寻找$p+1$个实数$\theta_0,\theta_1,\dots,\theta_p$。其中$\theta_0$称为bias（偏置）。

样本集也可以写成矩阵形式

$$
X=\begin{bmatrix}x_1^\top\\ \vdots\\ x_n^\top\end{bmatrix}\in\mathbb R^{n\times(p+1)}, \,\,\, y=\begin{bmatrix}y_1\\\vdots\\y_n\end{bmatrix}\in\mathbb R^{n}
$$

### Maximum Likelihood Estimation

在上面定义的预设下，<u>模型的最“好”权重$\theta$就应该是$\beta$</u>。然而，我们无法知道世界预设的$\beta$的具体值。我们只能通过样本集来估计$\beta$。机器学习中经常采用常用统计学上称为“最大似然估计(maximum likelihood estimation, MLE)”的方法。它的基本想法是：当估计一个已经建立的模型的参数$\beta$时，最好的估计$\theta$应当使得样本集以最大的概率被采样。用贝叶斯的语言来说，先验是权重$\beta$均匀分布，证据是已经采用得到的样本集，当先验假设取某个具体的参数选择$\tilde\beta$时，似然就是$\tilde\beta$下采样到样本集的概率，最大似然估计说的是，我们应该取让似然最大的那个$\tilde\beta$。

按照预设的概率分布采样得到样本集的概率是$\prod\limits_{i=1}^{n}\dfrac{1}{\sqrt{2\pi}\,\sigma}\exp\!\Big(-\dfrac{(x_i^\top\beta-y_i)^{2}}{2\sigma^{2}}\Big)$。令
$$
L(\theta)=\prod\limits_{i=1}^{n}\dfrac{1}{\sqrt{2\pi}\,\sigma}\exp\!\Big(-\dfrac{(y_i-x_i^\top\theta)^{2}}{2\sigma^{2}}\Big)
$$
$L(\theta)$称为“似然函数(likelihood function)”。根据最大似然估计，我们要求$L(\theta)$的最大值点。

对$L(\theta)$取对数，得$\log L(\theta)=-n\log\big(\sqrt{2\pi}\,\sigma\big)-\dfrac{1}{2\sigma^{2}}\sum\limits_{i\in [n]}\big(x_i^\top\theta-y_i\big)^{2}$。去掉和$\theta$无关的项，最大化$\log L(\theta)$等价于最小化$\sum\limits_{i\in [n]}\big(x_i^\top\theta-y_i\big)^{2}$。令
$$
J(\theta)=\|X\theta-y\|^2
$$
求出$J(\theta)$的最小值点$\theta^*$就是我们的目标。在机器学习里，$J(\theta)$称为“目标函数(objective function)”。

### Cross Entropy

从信息论的视角看，最大似然估计是在最小化“经验分布”和“模型分布”之间的[交叉熵](/post/5ryouo/#交叉熵)：

用$\hat p_{\text{data}}$表示“经验分布”，它在样本点上的等概率分布，其余位置概率为0。用$p(y\mid x;\theta)$表示“选定参数$\theta$时，模型输入样本$x$时输出$y$的概率”，这就是“模型分布”。根据最大似然估计，要选择最好的$\theta$，只需最大化$\prod\limits_{i=1}^{n} p(y_i\mid x_i;\theta)$，也即最小化$-\sum\limits_{i\in [n]}\log p(y_i\mid x_i;\theta)$。根据经验分布的定义，这可以写作$-\mathbb{E}_{x\sim \hat p_{\text{data}}}[\log p(y\mid x;\theta)]$，也即$x$在经验分布中采样时模型与标签吻合概率的对数的期望，也就是
$$
-\sum\limits_{x,y}\hat p_{\text{data}}(x,y)\log p(y\mid x;\theta)
$$
这恰好是模型分布$p(y\mid x;\theta)$相对于经验分布$\hat p_{\text{data}}$的交叉熵。我们知道，交叉熵衡量两个分布之间的某种“距离”。最大似然估计就是在把模型分布拉向经验分布，从而使模型的预测尽量与已有的经验（采得到的训练集）靠近。这对应于机器学习中的“监督学习(supervised learning)”，模型是在样本集的“监督”下靠近样本集的分布。

> 交叉熵$-\sum p\log q$还可以写作$\sum p\log \dfrac{p}{q}-\sum p\log p$，也就是$D_{\text{KL}}(p\| q)+H(p)$。而在这里，$H(\hat p_{\text{data}})$是定值。因此最大似然估计又等价于在最小化“模型分布”和“经验分布”之间的KL divergence。

### Loss Function

给定一组$\theta$，对于样本$x_i$，记模型预测的结果$f(x_i;\theta)=\hat y_i$。根据最大似然估计，我们要最小化$J(\theta)=\|X\theta-y\|^2$。也就是最小化$\sum\limits_{i\in [n]}\big(x_i^\top\theta-y_i\big)^2$。也就是最小化$\sum\limits_{i\in [n]}\big(\hat y_i-y_i\big)^2$。

其中，$(\hat y_i-y_i)^2$这一项是对于单个样本的。机器学习里，称这个函数为“损失函数(loss function)”，记为
$$
\ell(\hat y_i,y_i)=(\hat y_i-y_i)^2
$$
在线性回归里，目标函数恰好等于每个样本上损失函数之和。

### Gradient Descent

计算可知，目标函数$J(\theta)$的Hessian矩阵$\nabla^2 J(\theta)=X^\top X\succeq 0$，可见$J(\theta)$是凸函数。因此我们可以用凸优化的方法来求$J(\theta)$的最小值点。[梯度下降](/post/1wj7do/#梯度下降)是最常见的凸优化算法。根据$\nabla J(\theta)=(X\theta-y)^\top X=\sum\limits_{i\in [n]}\big(x_i^\top\theta-y_i\big)x_i$，梯度下降的迭代$\theta\ \leftarrow\ \theta-\alpha\nabla J(\theta)$在这里就是：
$$
\theta\ \leftarrow\ \theta-\alpha\sum\limits_{i\in [n]}\big(x_i^\top\theta-y_i\big)x_i
$$
其中$\alpha>0$，在机器学习里称为学习率(learning rate)。

> 以上计算过程中，不失一般性给$J(\theta)$乘了常数$\dfrac{1}{2}$，不影响其最小值点。这样省去了求导后的常数系数。

上面这种梯度下降算法在更新$\theta$时，每次都要遍历全部$n$个样本才更新一次参数，这称为“批量梯度下降(batch gradient descent)”。而实践中$n$通常很大。如果梯度下降需要1000次才收敛，就需要读取整个数据集1000次。

考虑到增量的线性性，梯度下降实际上可以在每个样本点上单独做：
$$
\theta\ \leftarrow\ \theta-\alpha\big(x_i^\top\theta-y_i\big)x_i
$$
不过，如果每次只用一个样本点更新参数，硬件上的计算单元大部分时间都将在空转。此外，从数学上看用单个样本点的更新代替全批量的更新，相当于在曲面上选择了一个下降速度更慢的方向，此时学习率不能开得太大，不然难以收敛。而小的学习率也将意味着更慢的收敛速度。可见，这种在单个样本点上做的更新也不是最佳的方案。

实践中，一个更优的方案是每次选取一个$n$个样本里一个小的子集(batch)，在这些样本上更新参数。这称为“小批量梯度下降(mini-batch gradient descent)”。每次的batch可以从$n$个样本里随机抽取，这称为“随机梯度下降(stochastic gradient descent, SGD)”。从数学上看，这是用一个“<u>带有噪声的</u>梯度方向”代替完全精确的梯度方向，这个下降方向虽然不是“下降最快”的方向，但只需要更小的计算代价，也总体保持下降趋势。在适当的条件下（例如步长逐渐减小），可以严格证明随机梯度下降仍然收敛到最优解，详见[随机近似](/post/315nvg/#随机梯度下降)一文。在实践中，相比于全批量梯度下降，这是达成训练效果所消耗资源更少的训练方法。

这些关于如何让梯度下降或其他最优化算法做得更好的研究一般称为“优化器(optimizer)”。我们之后还会讨论更多与优化器有关的内容（比如[Adam算法](/post/4h4f9z/#adam)）。

> 其实，线性回归里的最优$\theta$可以直接由最小二乘法给出封闭解$\theta=(X^\top X)^{-1}X^\top y$。封闭解虽然能够一步到位、无需调参，但计算量约为$O(np^2+p^3)$，当样本输入维数$p$很大时，这甚至是不可接受的。而梯度下降每次迭代只需$O(np)$。另一方面，线性回归只是一类极其特殊的问题，而绝大多数机器学习问题是没有封闭解的。

## Logistic Regression

### Logistic Regression Problem

考虑一个“心脏病预测”的问题。医院根据体检报告来预测受检者一年后是否会有得心脏病的风险。一年后会不会得病将是事实，也即结果可以表示为$\{0,1\}$中的一个元素；而医院的预测则是根据体检报告中有限个指标来预测概率，也即$[0,1]$中的一个实数。之所以要引入概率，是因为受检者存在诸多“未被记录”的因素。

假设体检报告记录下的有限个状态可以表示为一个$p$维向量，那么预测概率就变成了一个$\mathcal D=\{(x_i,y_i)\}_{i=1}^{n}$，$x_i\in\mathbb R^{p}$，$y_i\in \{0,1\}$的回归问题。这类问题称为“逻辑回归问题(logistic regression problem)”。

根据$p$维状态$x$和结果$y$建立概率空间，令随机变量$X$表示记录的$p$维状态，$Y$表示对应的结果。那么，由[贝叶斯公式](/post/53guuf/#贝叶斯公式)有$P(Y=1\mid X=x)=\dfrac{P(X=x\mid Y=1)P(Y=1)}{P(X=x)}$，$P(Y=0\mid X=x)=\dfrac{P(X=x\mid Y=0)P(Y=0)}{P(X=x)}$。其中，$P(Y=1)+P(Y=0)=1$。联立这三个等式可得
$$
\dfrac{P(Y=1\mid X=x)}{1-P(Y=1\mid X=x)}=\dfrac{P(Y=1)}{1-P(Y=1)}\cdot \dfrac{P(X=x\mid Y=1)}{P(X=x\mid Y=0)}
$$
取对数得
$$
\log\dfrac{P(Y=1\mid X=x)}{1-P(Y=1\mid X=x)}=\log\dfrac{P(Y=1)}{1-P(Y=1)}+\log \dfrac{P(X=x\mid Y=1)}{P(X=x\mid Y=0)}
$$
定义$\text{logit}(s)=\log\dfrac{s}{1-s}$，则

$$
\text{logit}(P(Y=1\mid X=x))=\text{logit}(P(Y=1))+\log \dfrac{P(X=x\mid Y=1)}{P(X=x\mid Y=0)}
$$
其中，$P(X=x\mid Y=1)$，$P(X=x\mid Y=0)$这两项表示一年后会得心脏病和不会得心脏病的人的体检指标的分布状况。仿照线性回归一节里加强预设的做法，我们预设这两个分布都是（多元）正态分布，且两个分布的协方差矩阵相等。也即，存在均值向量$\mu_0,\mu_1$和正定的协方差矩阵$\Sigma$，满足$P(X=x\mid Y=1)=\dfrac{1}{\sqrt{(2\pi)^{p}\det\Sigma}}\exp\left(-\dfrac{1}{2}(x-\mu_1)^\top\Sigma^{-1}(x-\mu_1)\right)$，$P(X=x\mid Y=0)=\dfrac{1}{\sqrt{(2\pi)^{p}\det\Sigma}}\exp\left(-\dfrac{1}{2}(x-\mu_0)^\top\Sigma^{-1}(x-\mu_0)\right)$。计算可得$\log \dfrac{P(X=x\mid Y=1)}{P(X=x\mid Y=0)}=(\mu_1-\mu_0)^\top\Sigma^{-1}x-\dfrac{1}{2}\left(\mu_1^\top\Sigma^{-1}\mu_1-\mu_0^\top\Sigma^{-1}\mu_0\right)$。整理得

$$
\text{logit}(P(Y=1\mid X=x))=(\mu_1-\mu_0)^\top\Sigma^{-1}x+\left(\text{logit}(P(Y=1))-\dfrac{1}{2}\left(\mu_1^\top\Sigma^{-1}\mu_1-\mu_0^\top\Sigma^{-1}\mu_0\right)\right)
$$

综上可知，在我们的预设下，受检者一年后得病的概率可以用一个关于$x$的线性函数来预测。

> 其实，我们先预设了正态分布，然后推出了一个必要不充分条件“$\text{logit}(P(Y=1\mid X=x))$是关于$x$的线性函数”，这才是逻辑回归真正用到的预设。这个预设比正态分布的预设弱。我们将在高斯判别分析（超链接TODO）一节中讨论预设和正态分布一样强的情形。

### Logistic Regression Model

在我们的预设下，存在$\beta$使得：
$$
\text{logit}(P(Y=1\mid X=x))=x^\top \beta
$$
也即
$$
P(Y=1\mid X=x)=\dfrac{1}{1+e^{-x^\top \beta}}
$$
这就是逻辑回归的模型
$$
f(x;\theta)=\dfrac{1}{1+e^{-x^\top \theta}}
$$
其中，函数$\sigma(s)=\dfrac{1}{1+e^{-s}}$称为sigmoid函数。

<img src="../../../image/image-20261210022037486.png" alt="image-20261210022037486" style="zoom:50%;" />

同样，我们用最大似然估计求解目标函数（损失函数）。给定参数$\theta$和样本集$\mathcal D=\{(x_i,y_i)\}_{i=1}^{n}$，单个样本$(x_i,y_i)$被采样到的概率为$\mathbb{1}[y_i=1]\cdot f(x_i;\theta)+\mathbb{1}[y_i=0]\cdot\left(1-f(x_i;\theta)\right)=f(x_i;\theta)^{y_i}(1-f(x_i;\theta))^{1-y_i}=\left(\dfrac{1}{1+e^{-x_i^\top \theta}}\right)^{y_i}\left(1-\dfrac{1}{1+e^{-x_i^\top\theta}}\right)^{1-y_i}=\dfrac{e^{y_ix_i^\top \theta}}{1+e^{x_i^\top \theta}}$。因此整个样本集被采样到的概率为
$$
L(\theta)=\prod\limits_{i=1}^{n}\dfrac{e^{y_ix_i^\top\theta}}{1+e^{x_i^\top \theta}}
$$
取对数得$\log L(\theta)=\sum\limits_{i\in [n]}\left[y_ix_i^\top \theta-\log(1+e^{x_i^\top \theta})\right]$。令目标函数$J(\theta)=-\log L(\theta)$，这关于$\theta$是一个凸函数，可以用梯度下降来求最小值。

> 计算可得，单个样本上的损失函数为$\ell(\hat y_i,y_i)=-\Big[y_i\log\hat y_i+(1-y_i)\log(1-\hat y_i)\Big]$。这恰好是单个样本上模型分布$(\hat y_i,1-\hat y_i)$相对于样本分布$(y_i,1-y_i)$的交叉熵。

$\dfrac{\partial J}{\partial \theta_j}=-\sum\limits_{i\in [n]}\left[y_i-\dfrac{e^{x_i^\top \theta}}{1+e^{x_i^\top \theta}}\right]x_{ij}=-\sum\limits_{i\in [n]}(y_i-f(x_i;\theta))x_{ij}$，因此梯度下降的迭代式为
$$
\theta\leftarrow\theta+\alpha\sum\limits_{i\in [n]}(y_i-f(x_i;\theta))x_i
$$

这个迭代式同样可以应用随机梯度下降。

### Linear Binary Classification

#### Perceptron

逻辑回归的样本集里，标签是二元的。从数据上看，它对应一个“二分类问题(binary classification problem)”：根据体检数据，把受检者分为“一年后会得病”和“一年后不会得病”两类。由sigmoid函数定义的逻辑回归模型并不天然是一个二分类的模型，但我们可以很方便的把它改造为一个二分类模型。给定$x,\theta$，只需设定固定一个阈值$t$，令

$$
g(x;\theta)=\mathbb{1}[f(x;\theta)>t]
$$

这样就基于逻辑回归的方法构造出来一个“分类器(classifier)”。一般可以取$t=1/2$，那么这个分类器就是通过逻辑回归给出的概率$f(x;\theta)$是否超过一半来对受检者做分类的。

代入$f(x;\theta)=\dfrac{1}{1+e^{-x^\top \theta}}$，可见$g(x;\theta)=1$当且仅当$x^\top \theta+\log\left(\dfrac{1}{t}-1\right)>0$。可见分类器是以超平面$x^\top \theta+\log\left(\dfrac{1}{t}-1\right)=0$为“分类面”，把输入空间$\mathbb{R}^{p}$分成了两个半空间。这印证了逻辑回归本质上也是一个“线性模型”，用逻辑回归分类器来做二分类问题，相当于把空间用一个超平面分成两半，两半各属于一类。

如果仅仅是用超平面做分类面，可以直接令模型为
$$
h(x;\theta)=\mathbb{1}[x^\top \theta>0]
$$
这也是一个线性模型，称为“感知机(perceptron)”。感知机模型$h$和基于逻辑回归的分类器$g$在数学结构上是完全相同的（套在线性项$x^\top \theta$外面的sigmoid对函数值毫无影响）。

可以使用感知机模型做二分类的问题是“线性二分类问题”。线性二分类问题关于世界的预设，最直接的就是“存在一个分类面恰好把两类问题的形状完美分开”。例如，考虑一个根据花瓣的长与宽分辨花朵品种的例子。如果已知品种A的花瓣长小于2cm、宽小于1cm，而品种B的花瓣长大于3cm，宽大于4cm，那么$\mathbb{R}^2$内一定存在一条直线能把这两个品种分开。这一预设称为“线性可分”：存在$\gamma$，使得全体$y=1$的$(x,y)$满足$x^\top \gamma>0$；全体$y=0$的$(x,y)$满足$x^\top \gamma<0$。

<img src="../../../image/image-20261213063519454.png" alt="image-20261213063519454" style="zoom:50%;" />

还可以有一个比“线性可分”弱一些的预设。如果已知品种C的花瓣长宽都在2~7cm，品种D的花瓣长宽都在6~11cm，那么两个品种会有一个重叠区域。然而，因为重叠区域很小，用一个线性模型仍然可以区分大多数的品种。只不过任何线性模型都一定会有概率犯错。为了描述这个预设，我们<u>在定义问题时</u>引入一个分布$\beta$：对于任何输入$x$，真实世界里C和D的占比分别为$\beta_C(x)$和$\beta_D(x)$，其中$\beta_C(x)+\beta_D(x)=1$。假如能够预测这样一个分布，那么可以由一个线性分类器实现的是：总是选择$\arg\max\limits_{k\in\{C,D\}}\beta_k(x)$作为预测结果。为了让这样的预测结果是可靠的，对分布$\beta$提出要求：存在一个超平面$x^\top\gamma=0$，使得满足$\max(\beta_C(x),\beta_D(x))=\beta_C(x)$和$\max(\beta_C(x),\beta_D(x))=\beta_D(x)$的$x$分居该超平面两侧。

在$\beta_C(x)+\beta_D(x)=1$的约束下，其实没有必要引入$\beta_C(x),\beta_D(x)$两个函数，只需引入一个$\beta(x)$函数表示$C$的占比，然后令$1-\beta(x)$表示$D$的占比。因此，对于一般情况，上面这种弱化了的预设<u>等价于</u>：预设一个真实世界里$\mathbb{R}^{p}$上的函数$\beta(x)$，满足“存在一个$\mathbb{R}^{p}$中的超平面，使得满足$\beta(x)>1/2$和$\beta(x)<1/2$的$x$分居超平面两侧”。

<img src="../../../image/image-20261213063753636.png" alt="image-20261213063753636" style="zoom:50%;" />

接下来我们按照这个弱化了的预设来做最大似然估计。一个候选世界由一个函数$\tilde\beta$给出，它必须满足预设“存在$\gamma$，使得$\tilde\beta(x)>\dfrac{1}{2}$当且仅当$x^\top\gamma>0$”。给定$\tilde\beta$，样本集被采样到的概率为$L(\tilde\beta)=\prod \limits_{i=1}^{n} \tilde\beta (x_i)^{y_i}\big(1-\tilde\beta(x_i)\big)^{1-y_i}$。那么，可以按$\gamma$给候选世界分组，对于固定的$\gamma$分析最好的$\tilde \beta$，然后再分析最好的$\gamma$。

$\gamma$固定时，它确定了一个分类面$x^\top \gamma=0$。不妨假设样本点的$x_i$没有重合的，那么可以对样本点$(x_i,y_i)$分类讨论：

* 当$x_i^\top\gamma>0$时，预设要求$\tilde\beta(x_i)>\dfrac12$。如果$y_i=1$，也即$h(x_i;\gamma)=y_i$时，那么这个样本点为$L(\tilde\beta)$贡献$\tilde \beta(x_i)$，因为贡献越大越好，所以应该取$\tilde \beta(x_i)=1$；如果$y_i=0$，也即$h(x_i;\gamma)\neq y_i$时，则贡献$1-\tilde\beta(x_i)$，应该取$\tilde \beta(x_i)$趋向$1/2$；
* 当$x_i^\top\gamma<0$时，预设要求$\tilde\beta(x_i)<\dfrac12$。如果$y_i=0$，也即$h(x_i;\gamma)=y_i$时，则贡献$1-\tilde \beta(x_i)$，应该取$\tilde \beta(x_i)=0$；如果$y_i=1$，也即$h(x_i;\gamma)\neq y_i$时，则贡献$\tilde\beta(x_i)$，应该取$\tilde \beta(x_i)$趋向$1/2$；

由此可见，对于固定的$\gamma$，使得似然函数最大的$\tilde\beta$应该满足：对于每个$x_i$，$h(x_i;\gamma)=y_i$时取$\tilde\beta(x_i)=y_i$，贡献为1；$h(x_i;\gamma)\neq y_i$时取$\tilde\beta(x_i)=1/2$，贡献为$1/2$。因此，似然函数的最大值可以写作$\left(\dfrac{1}{2}\right)^{\sum\limits_{i\in [n]}\mathbb{1}[h(x_i;\gamma)\neq y_i]}$。

接下来寻找最好的$\gamma$。要使得$\left(\dfrac{1}{2}\right)^{\sum\limits_{i\in [n]}\mathbb{1}[h(x_i;\gamma)\neq y_i]}$尽量大，就要让满足$h(x_i;\gamma)\neq y_i$的样本点尽量少。这就是最大似然估计的分析结果——模型的最好权重$\theta$应该让满足$h(x_i;\theta)=y_i$的样本点<u>个数</u>尽量多，也即让不满足的个数尽量少。目标函数是一个样本点上计数的函数：
$$
J(\theta)=\sum\limits_{i\in [n]}\mathbb{1}[h(x_i;\theta)\neq y_i]
$$
对应单个样本上的损失函数就是
$$
\ell(\hat y_i,y_i)=\mathbb{1}[\hat y_i\neq y_i]
$$
这称为“0-1 loss”。我们看到，这个预设下的线性分类问题由最大似然估计给出的目标函数是一个分段常数函数。这意味着，当感知机的分类面转动一个微小的角度时，目标函数的值不会有任何变化。所以，梯度下降法在这里失效了——梯度不是0就是无穷大！

#### Logistic Regression for Binary Classification

回过头来，我们能不能直接借用逻辑回归里的sigmoid模型呢？比较逻辑回归的模型$f$和感知机模型$h$，把它们都看作关于$x^\top \theta$的函数，分别对应$f(s)=\dfrac{1}{1+e^{-s}}$与$h(s)=\mathbb{1}[s>0]$。它们的函数图像如下：

<img src="../../../image/image-20261213200836089.png" alt="image-20261213200836089" style="zoom:50%;" />

可见，这两个模型在数学形式上极其相似，$f$可以看作对$h$的“光滑化”。因此但从模型的函数选择上来看，二者的表达能力不会有很大的差别。差别在于，模型$h$在线性二分类的问题预设下由最大似然估计给出的损失（交叉熵损失）不可求导，而模型$f$在逻辑回归问题的预设下由最大似然估计给出的交叉熵损失却是可求导的。那么自然要问，如果在线性二分类问题里引入$f$在逻辑回归问题下推出的交叉熵损失，对于线性二分类问题意味着什么预设？

在感知机的弱化版本预设里，我们假定真实世界存在$\mathbb{R}^{p}$上的函数$\beta_C(x),\beta_D(x)$，表示C品种和D品种的占比，其中$\beta_C(x)$在每个位置上是独立的。为了理解逻辑回归模型对二分类问题的预设，我们仿照当时的做法，对$\beta_C(x),\beta_D(x)$提出一个额外的要求：假设C品种和D品种都满足正态分布$\mathcal{N}(\mu_C,\Sigma),\mathcal{N}(\mu_D,\Sigma)$，这可以推出必要不充分条件$\log\dfrac{\beta_C(x)}{\beta_D(x)}=(\mu_C-\mu_D)^\top\Sigma^{-1}x-\dfrac{1}{2}\left(\mu_C^\top\Sigma^{-1}\mu_C-\mu_D^\top\Sigma^{-1}\mu_D\right)+\log\dfrac{\text{Num}_C}{\text{Num}_D}$（其中$\text{Num}_C,\text{Num}_D$表示两个品种的花的总数，它们的比值是世界预设的常数）。拓展到一般情况，等价地，相当于我们对世界预设一个分布函数$\beta(x)$，要求$\log \dfrac{\beta(x)}{1-\beta(x)}$是关于$x$的线性函数。

因此，用逻辑回归模型$f(x;\theta)$做二分类问题，相当于用$f(x;\theta)$给出一个对分布函数$\beta(x)$的估计。而我们起初用$g(x;\theta)=\mathbb{1}[f(x;\theta)>1/2]$对$f$所做的改造，和我们在感知机的弱化版本预设里所做的是同一件事：选分布占比高的品种作为判断结果。而经过上述推导，我们得以理解把逻辑回归模型用于二分类问题，绝不仅是感知机的0-1 loss失效后仅仅出于光滑化的理由选择的替代品。对于二分类问题，逻辑回归模型$f(x;\theta)$本身恰好给出了一种特定的关于$\beta(x)$的预设下对$\beta(x)$本身的估计。

## Linear Multiclass Classification

基于我们关于线性二分类问题的讨论，很容易把它推广到“线性多分类问题(linear multiclass classification)”。例如，如果现在花有$A_1,\cdots,A_N$共$N$个品种，现在要对花的品种做分类，样本点标签取$y_i=\{1,\cdots,N\}$。延续我们对世界的预设，假设$\beta_{A_1}(x),\cdots,\beta_{A_N}(x)$是真实世界里各种品种的花的占比，$\beta_{A_1}(x)+\cdots+\beta_{A_N}(x)=1$。

### Multiclass Perceptron

如果像上一节的感知机模型那样，关于$x$独立的要求模型预测占比最多的品种，也即“存在$\gamma_1,\cdots,\gamma_N$，使得$\arg\max\limits_{j}\beta_{A_j}(x)=\arg\max\limits_{j}x^\top\gamma_j$”，就会再次遇到目标函数不可求导的情况。令模型为$h(x;\theta^{(1)},\cdots,\theta^{(N)})=\arg\max\limits_{j}x^\top\theta^{(j)}$，这也称为“多分类感知机(multiclass perceptron)”。用相同方法做最大似然估计，得到的目标函数是$J(\theta)=\sum\limits_{i\in [n]}\mathbb{1}[h(x_i;\theta^{(1)},\cdots,\theta^{(N)})\neq y_i]$。这同样对应0-1 loss，无法做梯度下降。

### Softmax Regression

因此，我们再次转向逻辑回归那种“光滑”的模型。从对世界的预设出发推导：假设各品种满足正态分布$\mathcal{N}(\mu_1,\Sigma),\cdots,\mathcal{N}(\mu_N,\Sigma)$，这可以推出（必要不充分条件）$\beta_{A_1}(x),\cdots,\beta_{A_N}(x)$之间的比值为$\text{Num}_{A_1}\cdot\exp\left(-\dfrac{1}{2}(x-\mu_1)^\top\Sigma^{-1}(x-\mu_1)\right), \cdots,\text{Num}_{A_N}\cdot\exp\left(-\dfrac{1}{2}(x-\mu_N)^\top\Sigma^{-1}(x-\mu_N)\right)$（其中$\text{Num}_{A_j}$表示$A_j$品种的花的总数，是常数），也即$\exp\left(\mu_1^\top\Sigma^{-1}x+C_1\right),\cdots,\exp\left(\mu_N^\top\Sigma^{-1}x+C_N\right)$，$C_j$是常数。也就是说，我们可以令模型含有$N$个线性系数$\theta^{(1)},\cdots,\theta^{(N)}$，使得$\{e^{x^{\top}\theta^{(j)}}\}$的比例与$\{\beta_{A_j}(x)\}$的比例吻合。也即，对于任意$j\in [N]$，$\dfrac{e^{x^{\top}\theta^{(j)}}}{\sum\limits_{i\in [N]}e^{x^{\top}\theta^{(i)}}}=\dfrac{\beta_{A_j}(x)}{\sum\limits_{i\in [N]}\beta_{A_i}(x)}=\beta_{A_j}(x)$。换言之，在这个预设下，下面这个模型就可以用来预测占比：
$$
f_j(x;\theta^{(1)},\cdots,\theta^{(N)})=\dfrac{e^{x^{\top}\theta^{(j)}}}{\sum\limits_{i\in [N]}e^{x^{\top}\theta^{(i)}}}
$$
把$N$个$x^\top \theta^{(j)}$看作自变量，这给出了一个$N$元函数
$$
\text{softmax}_j(s_1,\cdots,s_N)=\dfrac{e^{s_j}}{\sum\limits_{i\in [N]}e^{s_i}}
$$
Softmax的$N$个输出可以看作一个$N$元概率分布。

“Softmax”的名字指的是“soft-argmax”，它是对argmax函数的一种光滑化。这里的“光滑化”指的是：如果把$\arg\max(s_1,\cdots,s_N)$也看作输出一个$N$元概率分布，不妨设$s_k$是最大的那个，那么$\arg\max_k(s_1,\cdots,s_N)=1$，对于$j\neq k$则$\arg\max_j(s_1,\cdots,s_N)=0$。这样的分布是“尖锐的(sharp)”的。相比之下，softmax的输出是“软(soft)”的，它把$s_1,\cdots,s_n$用指数函数做归一化，在$N$个位置都有值。

可以为softmax函数引入“温度(temperature)” $T$：
$$
\text{softmax}_j(s_1,\cdots,s_N;T)=\dfrac{e^{s_j/T}}{\sum\limits_{i\in [N]}e^{s_i/T}}
$$
以$s_1=1,s_2=2,s_3=0.5,s_4=3,s_5=2.6,s_6=1.5$为例，可以看到$T$越小softmax变得越尖锐，$T\to 0$时退化成argmax：

![image-20261213223408357](../../../image/image-20261213223408357.png)

Sigmoid函数可以看作softmax的特例：当$N=2$时，$\text{softmax}_1(s_1,s_2)=\dfrac{e^{s_1}}{e^{s_1}+e^{s_2}}=\dfrac{1}{1+e^{s_2-s_1}}=\sigma(s_1-s_2)$。而$\text{softmax}_1(s_1,s_2)$本质上是一个一元函数，因为softmax具有平移不变性：$\dfrac{e^{s_j+c}}{\sum\limits_{i\in [N]}e^{s_i+c}}=\dfrac{e^c\cdot e^{s_j}}{e^c\sum\limits_{i\in [N]}e^{s_i}}=\dfrac{e^{s_j}}{\sum\limits_{i\in [N]}e^{s_i}}$。在这个意义下，可以写$\text{softmax}(s_1-s_2)=\sigma(s_1-s_2)$，也即$\text{softmax}(s)=\sigma(s)$。

由此可见，“用softmax函数光滑化多分类感知机”其实是“用逻辑回归的sigmoid函数光滑化二分类感知机”的自然推广。使用$f_j(x;\theta^{(1)},\cdots,\theta^{(N)})=\dfrac{e^{x^{\top}\theta^{(j)}}}{\sum\limits_{i\in [N]}e^{x^{\top}\theta^{(i)}}}$做线性多分类问题也被称为“softmax回归”。

下面推导softmax回归的最大似然估计给出的目标函数。给定样本集$(x_i,y_i)$，似然函数为$L(\theta^{(1)},\cdots,\theta^{(N)})=\prod\limits_{i=1}^{n}\text{softmax}_{y_i}(x_i^\top \theta^{(1)},\cdots,x_i^\top \theta^{(N)})$。简写为$L(\theta)=\prod\limits_{i=1}^{n}f_{y_i}(x_i;\theta)$。目标函数就是它的负对数$J(\theta)=- \sum\limits_{i\in [n]}\log f_{y_i}(x_i;\theta)$。这个函数可以求梯度：

$$
\begin{aligned}
\dfrac{\partial J(\theta)}{\partial\theta^{(u)}}&=-\sum\limits_{i\in [n]}\dfrac{\partial }{\partial\theta^{(u)}}\left(\log f_{y_i}(x_i;\theta)\right)\\
&=-\sum\limits_{i\in [n]}\dfrac{\partial }{\partial\theta^{(u)}}\left(\log\text{softmax}_{y_i}(x_i^\top \theta^{(1)},\cdots,x_i^\top \theta^{(N)})\right)\\
&=-\sum\limits_{i\in [n]}\dfrac{\partial }{\partial\theta^{(u)}}\left(\log\dfrac{e^{x_i^{\top}\theta^{(y_i)}}}{\sum\limits_{k\in [N]}e^{x_i^{\top}\theta^{(k)}}}\right)\\
&=-\sum\limits_{i\in [n]}\dfrac{\partial }{\partial\theta^{(u)}}\left(x_i^\top\theta^{(y_i)}-\log\sum\limits_{k\in [N]}e^{x_i^{\top}\theta^{(k)}}\right)\\
&=-\sum\limits_{i\in [n]}\left(\mathbb{1}[y_i=u]\cdot x_i-\dfrac{e^{x_i^{\top}\theta^{(u)}}}{\sum\limits_{k\in [N]}e^{x_i^{\top}\theta^{(k)}}}\cdot x_i\right)\\
&=\sum\limits_{i\in [n]}\left(f_u(x_i;\theta)-\mathbb{1}[y_i=u]\right)x_i
\end{aligned}
$$

这和逻辑回归的梯度形式完全相同：模型的预测与标签做差，再乘以样本点的输入。

梯度下降的表达式为：
$$
\theta^{(u)}\leftarrow\theta^{(u)}-\alpha\sum\limits_{i\in [n]}\left(f_u(x_i;\theta)-\mathbb{1}[y_i=u]\right)x_i
$$

## Reference

[1] Andrew Ng - Machine Learning
[2] Stanford CS229 Notes - Machine Learning
[3] Cornfield, J. (1962). Joint dependence of risk of coronary heart disease on serum cholesterol and systolic blood pressure: a discriminant function analysis
[4] Fisher, R. A. (1922). On the mathematical foundations of theoretical statistics
[5] Prentice, R. L., & Pyke, R. (1979). Logistic disease incidence models and case-control studies
[6] Bartlett, P. L., Jordan, M. I., & McAuliffe, J. D. (2006). Convexity, classification, and risk bounds. Journal of the American Statistical Association
[7] Gneiting, T., & Raftery, A. E. (2007). Strictly proper scoring rules, prediction, and estimation. Journal of the American Statistical Association





